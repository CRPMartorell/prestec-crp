# Aplicació CRP a Google Workspace

Aquesta carpeta conté la versió **Apps Script + Google Sheets + Gmail/Drive** de
l’aplicació. És la via per publicar el catàleg en un **Google Workspace for
Education** sense contractar cap hosting PHP/MySQL.

La interfície React és la mateixa que la versió HTTP. El que canvia és el
backend: en lloc de `server/` (PHP + MySQL) fa servir Apps Script, un full de
càlcul privat i els serveis de Google.

> **No és un desplegament de la versió PHP.** És una adaptació de la mateixa
> aplicació a una altra plataforma. La versió PHP continua existint i es pot
> desplegar a Hetzner si mai es permet.

---

## 1. Arquitectura

```
Google Sites (opcional, domini propi)
│
├── pàgina pública
│   └── web app d'Apps Script (accés «Qualsevol»)
│       ├── Index.html  → React (catàleg + formulari)
│       └── getCataleg / crearReserva
│
└── pàgina interna (només domini)
    └── web app d'Apps Script (accés «Només domini»)
        ├── Admin.html  → React (panell)
        └── getPanell / validarReserva / desarMaterial / …
                          │
                          ▼
                 Google Sheets privat
                 + Drive (imatges)
                 + MailApp (correu)
```

Hi ha **un sol projecte d’Apps Script** i **dos desplegaments**:

| Desplegament | URL | Accés | Pàgina |
| --- | --- | --- | --- |
| Públic | `.../exec` | Qualsevol | `Index.html` |
| Intern | `.../exec?page=admin` | Només domini | `Admin.html` |

Totes les funcions d’administració criden `requireAdmin_()`. El desplegament
públic no pot llegir ni modificar dades personals encara que algú intenti
cridar una funció d’administració des de la consola del navegador.

> Per a un aïllament més fort es podrien separar en dos projectes d’Apps Script.
> Aquí s’ha optat per un projecte únic per simplificar el desplegament; la
> seguretat depèn de `requireAdmin_()` i del desplegament «Només domini».

---

## 2. Requisits

- Un compte de **Google Workspace for Education** amb accés a:
  - Google Sheets
  - Google Drive
  - Gmail
  - Apps Script
  - Google Sites (si es vol domini propi)
- Permís per publicar web apps d’Apps Script i per compartir fitxers de Drive.
- Un domini o subdomini per al catàleg, si no es vol la URL de Google Sites.
- Node.js i npm al teu ordinador per compilar el React.

---

## 3. Crear el full de càlcul

1. Crea un Google Sheets nou, per exemple **«CRP Préstec — dades»**.
2. No el comparteixis amb ningú més que el compte del CRP. Aquest full contindrà
   les dades personals de les reserves.
3. Copia l’ID del full: és la part entre `/d/` i `/edit` de la URL.
4. Les pestanyes es creen automàticament amb `inicialitzarFull()`; no cal crear-les a mà.

---

## 4. Crear el projecte d’Apps Script

### Opció A: des de l’editor web

1. Obre <https://script.google.com> amb el compte del CRP.
2. **Nou projecte**.
3. Copia-hi tots aquests fitxers:
   - `Config.gs`
   - `Correu.gs`
   - `Api.gs`
   - `Triggers.gs`
   - `Seed.gs`
   - `appsscript.json` (activa *Project Settings → Show `appsscript.json` manifest file*)
4. Copia també `Index.html` i `Admin.html`, que es generen amb
   `npm run build:apps-script`.

> Els noms dels fitxers `.gs` poden ser els que vulguis, però han de contenir
> aquest codi. `appsscript.json` s’ha d’activar a *Project Settings → Show
> `appsscript.json` manifest file*.

### Opció B: amb `clasp`

```bash
npm install -g @google/clasp
clasp login
cd apps-script
cp .clasp.json.example .clasp.json
# Edita .clasp.json i posa-hi el scriptId del projecte
clasp push
```

Per crear un projecte nou des de zero:

```bash
npx @google/clasp create --type webapp --title "CRP Préstec"
```

`clasp` no desplega les web apps amb l’accés correcte; els dos desplegaments
s’han de crear des de la UI d’Apps Script.

---

## 5. Configurar les propietats

A **Project Settings → Script properties**:

| Propietat | Obligatòria | Exemple | Funció |
| --- | --- | --- | --- |
| `SPREADSHEET_ID` | Sí | `1AbC...` | Full de càlcul privat |
| `ADMIN_DOMAIN` | Sí | `xtec.cat` | Domini(s) que poden entrar al panell; separats per comes |
| `CORREU_CRP` | Sí | `crp-martorell@xtec.cat` | Bústia que rep els avisos i `Reply-To` |
| `IMAGE_FOLDER_ID` | No | `1XyZ...` | Carpeta de Drive per a les imatges |
| `TZ` | No | `Europe/Madrid` | Zona horària |

Si `IMAGE_FOLDER_ID` no existeix, l’script crea una carpeta **«CRP Préstec -
Imatges»** al Drive del propietari.

---

## 6. Inicialitzar el full

1. Obre l’editor d’Apps Script.
2. Selecciona la funció **`inicialitzarFull`** i executa-la.
3. Autoritza els permisos (Sheets, Drive, Gmail, Apps Script).
4. Comprova que el full té les pestanyes:
   - `Materials`
   - `Torns`
   - `Reserves`
   - `Notificacions`
   - `Registre`
   - `Config`

`inicialitzarFull()` crea les pestanyes, hi posa les capçaleres i omple els
**10 materials i 6 torns** d’exemple. **No crea reserves ni dades personals.**
Pots editar o esborrar els materials des del panell.

### Migrar dades existents

Si ja tens dades al MySQL actual:

1. Exporta les taules `materials`, `torns` i, si cal conservar l’historial,
   `reserves` a CSV.
2. Copia les columnes al full amb els noms exactes de `SHEETS` (`Config.gs`).
   Les dates han d’estar en `YYYY-MM-DD` o `DD/MM/YYYY` segons la columna.
3. Per a les imatges, puja els fitxers a Drive i enganxa la URL pública a
   `url_imatge`.
4. No importis les reserves d’exemple ni dades de proves a producció.
5. Si importes reserves, ajusta `config.reserva_counter` al darrer número
   utilitzat perquè els IDs nous no es repeteixin.

Les reserves històriques es poden deixar fora del full i conservar-les només com
a exportació, si no cal consultar-les des del panell.

---

## 7. Compilar el React

Des de l’arrel del repositori:

```bash
npm install
npm run build:apps-script
```

Genera:

- `apps-script/Index.html` — catàleg públic
- `apps-script/Admin.html` — panell intern

Els dos fitxers són HTML autocontinguts (CSS i JS incrustats), perquè
HtmlService no serveix rutes `/assets/*` com un hosting normal.

Si canvies el React, torna a executar `npm run build:apps-script` i puja els
dos HTML al projecte d’Apps Script.

---

## 8. Desplegar les dues web apps

A l’editor d’Apps Script: **Deploy → New deployment → Web app**.

### Desplegament públic

- **Description:** `Catàleg públic`
- **Execute as:** `Me (el compte del CRP)`
- **Who has access:** `Anyone`
- **URL:** `https://script.google.com/macros/s/.../exec`

Aquesta URL és el catàleg. No ha de mostrar mai dades personals.

### Desplegament intern

Torna a **Deploy → New deployment → Web app**:

- **Description:** `Panell intern`
- **Execute as:** `Me`
- **Who has access:** `Anyone within [el domini del CRP]`
- **URL:** la mateixa que l’anterior, però amb `?page=admin`:
  `https://script.google.com/macros/s/.../exec?page=admin`

> El paràmetre `?page=admin` no és cap contrasenya: la protecció real és
> `ADMIN_DOMAIN` + l’accés «Només domini» + `requireAdmin_()`.

Guarda les dues URLs. La pública es farà servir al Google Sites i la interna
es pot desar com a marcador del personal.

---

## 9. Provar

1. Obre la URL pública en una finestra d’incògnit: ha de carregar el catàleg
   sense demanar compte.
2. Obre la URL interna amb un compte del domini: ha de carregar el panell.
3. Prova una reserva de prova.
4. Comprova que el correu arriba a `CORREU_CRP` i al docent.
5. Al panell, aprova la reserva i comprova el correu.
6. Puja una imatge d’un material i comprova que es veu al catàleg.
7. Exporta el CSV.
8. Executa `instalarRecordatoris()` una vegada i comprova el trigger.

---

## 10. Domini propi amb Google Sites

Apps Script no permet mapejar un domini directament a la web app. La solució
habitual és un **Google Sites**:

1. Crea un lloc a Google Sites.
2. Afegeix una pàgina pública i incrusta la URL pública d’Apps Script
   (*Insert → Embed → By URL*).
3. Publica el lloc amb el domini o subdomini que correspongui.
4. Comprova que l’iframe carrega; el desplegament públic té
   `XFrameOptionsMode.ALLOWALL`.
5. Per al panell, no l’incrustis: fes servir la URL interna directa. El
   desplegament intern té el mode `DEFAULT` (same-origin) per evitar
   clickjacking.

Si l’iframe no es pot incrustar per polítiques del Workspace, la URL directa de
la web app continua funcionant; el domini propi és una comoditat, no un
requisit tècnic.

> Si `xtec.cat` el gestiona un altre equip, potser no podràs mapejar aquest
> domini. Fes servir un subdomini propi o la URL de Sites.

---

## 11. Recordatoris

1. Obre l’editor d’Apps Script.
2. Executa **`instalarRecordatoris()`** amb un compte admin.
3. Autoritza els permisos.
4. Comprova *Triggers*: hi ha d’haver `recordatorisDiaris` cada dia a les 08:00.

El trigger s’executa amb el compte propietari del projecte. Si el compte es
desactiva o marxa, els recordatoris s’aturen: cal transferir el projecte o
tornar a instal·lar el trigger.

---

## 12. Correu

- `MailApp` envia des del compte que executa l’script. El `From` real és el
  compte propietari; el `Reply-To` és `CORREU_CRP`.
- Si vols que el `From` sigui `crp-martorell@xtec.cat`, aquesta adreça ha de
  ser un àlies autoritzat del compte o cal executar l’script amb aquest compte.
- Les quotes de Gmail/Workspace poden limitar els enviaments. Per al volum del
  CRP no hauria de ser un problema.
- Tots els enviaments queden registrats a `Notificacions`, encara que `MailApp`
  falli. No hi ha reintent automàtic; el CRP pot reenviar a mà.

---

## 13. Seguretat i RGPD

- El full de càlcul és privat; només el comparteix el compte del CRP.
- El desplegament públic només retorna materials, torns i ocupació. **No**
  retorna noms, centres, correus ni reserves.
- El desplegament intern és «Només domini» i totes les funcions d’administració
  comproven `ADMIN_DOMAIN`.
- Les imatges es fan públiques individualment a Drive perquè el catàleg les
  pugui mostrar; no es publica la carpeta sencera.
- Les notificacions i les reserves contenen PII. Cal definir una política de
  retenció i esborrar o anonimitzar les dades en acabar el curs.
- El catàleg públic no ha de mostrar mai el full de càlcul ni una pestanya amb
  reserves.
- Revisa el contracte de tractament de dades (DPA) del Workspace i la regió de
  dades que té configurada el centre.

---

## 14. Límits i diferències respecte de la versió PHP

| Tema | Versió PHP/MySQL | Versió Apps Script |
| --- | --- | --- |
| Base de dades | MySQL | Google Sheets |
| Transaccions | `SELECT ... FOR UPDATE` | `LockService` |
| Autenticació | `usuaris` + `password_hash` | Compte de Google + domini |
| Correu | `mail()` | `MailApp` |
| Imatges | `uploads/` | Google Drive |
| Desplegament | FTP | `clasp`/editor + dues web apps |
| Domini | directe | Google Sites |
| Límit d’execució | `max_execution_time` | 6 minuts |
| Quotes | les del hosting | les del Workspace |
| Tests | Vitest/E2E | React + proves del repositori |
| Exportació CSV | descàrrega directa | fitxer de Drive compartit només amb l’admin |

**No hi ha transaccions SQL.** Totes les escriptures passen per `LockService`
per evitar dobles reserves. El catàleg es cacheja 30 segons; les reserves es
tornen a comprovar dins del pany.

**No hi ha MySQL.** Els fulls de càlcul són adequats per al volum del CRP
(10–100 materials, poques reserves al mes), però no per a milers de files o
consultes complexes.

---

## 15. Actualitzacions

1. Fes els canvis al React.
2. `npm run build:apps-script`.
3. Puja `Index.html`, `Admin.html` i els `.gs` que hagin canviat.
4. Crea una **nova versió** del desplegament (Deploy → Manage deployments →
   Edit → New version). No reutilitzis `@HEAD` en producció.
5. Prova el catàleg i el panell.

Guarda una còpia del full (Fitxer → Descarregar → CSV/XLSX) abans de canvis
grans. Google Drive té historial de versions, però no és un pla de recuperació
complet.

---

## 16. Estructura de fitxers

```
apps-script/
├── appsscript.json       manifest
├── Config.gs             configuració, fulls, utilitats, auth
├── Correu.gs             MailApp i plantilles de correu
├── Api.gs                doGet, catàleg, Reserves, materials, imatges, CSV
├── Triggers.gs           recordatoris diaris
├── Seed.gs               materials/torns inicials
├── Index.html            generat (no es versiona)
├── Admin.html            generat (no es versiona)
└── .clasp.json.example   plantilla de clasp
```

`Index.html` i `Admin.html` estan al `.gitignore`: es regeneren amb
`npm run build:apps-script`.

---

## 17. Problemes freqüents

- **«Falta SPREADSHEET_ID»**: configura la propietat del script.
- **«Aquest compte no pertany al domini»**: revisa `ADMIN_DOMAIN` i que el
  desplegament intern sigui «Només domini».
- **El catàleg no veu els canvis**: espera 30 s (cache) o recarrega; les
  escriptures invaliden la cache.
- **La imatge no es veu**: comprova que el fitxer de Drive és públic amb
  enllaç i que el Workspace permet compartir-lo.
- **No arriba el correu**: revisa `MailApp` i les quotes; mira els logs
  d’Apps Script i la bústia d’spam.
- **El CSV no descarrega**: la versió Apps Script genera un fitxer a Drive i
  l’obre en una pestanya. Comprova que el navegador no bloquegi la pestanya i
  que el fitxer s’hagi compartit amb el teu compte.
- **L’iframe de Sites no carrega**: el desplegament públic ha de tenir
  `ALLOWALL`; el panell intern té `DEFAULT` (same-origin) i s’ha d’obrir directament.
