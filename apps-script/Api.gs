/**
 * API de l'aplicació. El mateix projecte serveix dues pàgines:
 *
 *   /exec              → catàleg públic (desplegament «Qualsevol»)
 *   /exec?page=admin   → panell intern (desplegament «Només domini»)
 *
 * Totes les funcions d'administració criden requireAdmin_(). El desplegament
 * públic no ha de poder llegir ni modificar dades personals.
 */

function doGet(e) {
  const page = String((e && e.parameter && e.parameter.page) || '').toLowerCase();

  if (page === 'admin') {
    try {
      requireAdmin_();
    } catch (error) {
      return HtmlService.createHtmlOutput(
        '<!doctype html><html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<title>Accés restringit</title></head><body style="font-family:system-ui;padding:2rem;max-width:38rem;margin:auto">' +
          '<h1>Accés restringit</h1><p>' +
          String(error.message || error).replace(/^\d{3}\|/, '') +
          '</p><p>Inicia sessió amb un compte de Google del domini del CRP i torna-ho a provar.</p>' +
          '</body></html>'
      ).setTitle('Accés restringit');
    }

    return HtmlService.createHtmlOutputFromFile('Admin')
      .setTitle('Gestió interna · Préstec CRP')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
  }

  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Préstec CRP · Centre de Recursos Pedagògics')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getSessio() {
  const email = requireAdmin_();
  return { autenticat: true, correu: email };
}

function getCataleg() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('crp_cataleg');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (error) {
      cache.remove('crp_cataleg');
    }
  }

  const materials = rows_('materials')
    .filter(row => text_(row.estat_general) !== 'Esborrany')
    .map(materialApi_)
    .sort((a, b) => a.id.localeCompare(b.id));

  const torns = rows_('torns').map(tornApi_).sort((a, b) => a.id.localeCompare(b.id));
  const actives = rows_('reserves').filter(reservaActiva_);

  const ocupacio = {};
  const setmanesOcupades = {};

  actives.forEach(row => {
    const idMaterial = text_(row.id_material);
    const torn = text_(row.torn_assignat);
    const inici = text_(row.data_inici_setmana);
    const fi = text_(row.data_fi_setmana);

    if (torn) {
      (ocupacio[idMaterial] = ocupacio[idMaterial] || []).push(torn);
    }
    if (inici && fi) {
      (setmanesOcupades[idMaterial] = setmanesOcupades[idMaterial] || []).push(inici + '/' + fi);
    }
  });

  const payload = {
    materials: materials,
    torns: torns,
    ocupacio: ocupacio,
    setmanesOcupades: setmanesOcupades,
  };

  cache.put('crp_cataleg', JSON.stringify(payload), 30);
  return payload;
}

function getPanell() {
  requireAdmin_();

  const materials = rows_('materials').map(materialApi_).sort((a, b) => a.id.localeCompare(b.id));
  const torns = rows_('torns').map(tornApi_).sort((a, b) => a.id.localeCompare(b.id));
  const reserves = rows_('reserves')
    .map(reservaApi_)
    .sort((a, b) => String(b.dataCreacio).localeCompare(String(a.dataCreacio)));
  const notificacions = rows_('notificacions')
    .map(notificacioApi_)
    .sort((a, b) => String(b.dataHora).localeCompare(String(a.dataHora)))
    .slice(0, 100);

  return {
    materials: materials,
    torns: torns,
    reserves: reserves,
    notificacions: notificacions,
  };
}

function crearReserva(dades) {
  dades = dades || {};

  const idMaterial = requiredText_(dades.idMaterial, 'idMaterial', 20);
  const material = find_('materials', idMaterial);
  if (!material) apiError_(404, 'El material no existeix.');

  if (text_(material.estat_general) !== 'Actiu') {
    apiError_(409, 'Aquest material no es pot reservar ara mateix.');
  }

  const esTorns = text_(material.model_prestec) === 'Torns';
  let torn = null;
  let inici = null;
  let fi = null;
  let tornRow = null;

  if (esTorns) {
    torn = requiredText_(dades.tornAssignat, 'tornAssignat', 10);
    tornRow = find_('torns', torn);
    if (!tornRow) apiError_(422, 'El torn indicat no existeix.');
  } else {
    inici = requiredText_(dades.dataIniciSetmana, 'dataIniciSetmana', 10);
    fi = requiredText_(dades.dataFiSetmana, 'dataFiSetmana', 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(inici) || !/^\d{4}-\d{2}-\d{2}$/.test(fi)) {
      apiError_(422, 'Les dates han de tenir el format YYYY-MM-DD.');
    }
    if (isWeekendIso_(inici) || isWeekendIso_(fi)) {
      apiError_(422, 'El període de préstec no pot començar ni acabar en dissabte o diumenge.');
    }

    const esperat = addDaysIso_(inici, 7);
    if (fi !== esperat) {
      apiError_(422, 'El préstec de maquinària és de 7 dies: la data final ha de ser ' + esperat + '.');
    }
  }

  const nom = requiredText_(dades.nomSollicitant, 'nomSollicitant', 200);
  const centre = requiredText_(dades.centreEducatiu, 'centreEducatiu', 200);
  const municipi = requiredText_(dades.municipi, 'municipi', 120);
  const correu = validEmail_(dades.correu);
  const observacions = optionalText_(dades.observacions, 'observacions', 1000);

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    apiError_(503, 'El servei està ocupat. Torna-ho a provar d\'aquí a uns segons.');
  }

  try {
    const materialActual = find_('materials', idMaterial);
    if (!materialActual || text_(materialActual.estat_general) !== 'Actiu') {
      apiError_(409, 'Aquest material ja no es pot reservar.');
    }

    const reserves = rows_('reserves');
    let conflicte = null;

    if (esTorns) {
      conflicte = reserves.find(
        row => text_(row.id_material) === idMaterial && text_(row.torn_assignat) === torn && reservaActiva_(row)
      );
      if (conflicte) apiError_(409, 'Aquest torn acaba d\'ocupar-se. Tria\'n un altre.');
    } else {
      conflicte = reserves.find(
        row =>
          text_(row.id_material) === idMaterial &&
          reservaActiva_(row) &&
          text_(row.data_inici_setmana) <= fi &&
          text_(row.data_fi_setmana) >= inici
      );
      if (conflicte) apiError_(409, 'Aquestes dates ja estan reservades per a aquest equip.');
    }

    const id = nextReservaId_();
    const ara = nowIso_();
    const retorn = esTorns ? text_(tornRow.data_final_iso) : fi;

    const fila = {
      id_reserva: id,
      id_material: idMaterial,
      tipus: text_(materialActual.tipus),
      torn_assignat: torn || '',
      data_inici_setmana: inici || '',
      data_fi_setmana: fi || '',
      nom_sollicitant: nom,
      centre: centre,
      municipi: municipi,
      correu: correu,
      observacions: observacions,
      estat: 'Pendent de Validació',
      data_hora_recollida: '',
      data_creacio: ara,
      data_retorn: retorn || '',
    };

    append_('reserves', fila);
    notificaAvisCrp_(fila, materialActual);
    audit_('public', 'crearReserva', id, '');
    invalidaCataleg_();

    return reservaApi_(fila);
  } finally {
    lock.releaseLock();
  }
}

function validarReserva(id, estat, recollida) {
  const usuari = requireAdmin_();
  const idReserva = requiredText_(id, 'idReserva', 20);

  if (['Concedida', 'Denegada', 'Finalitzada'].indexOf(estat) < 0) {
    apiError_(422, 'Estat no vàlid.');
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) apiError_(503, 'El servei està ocupat. Torna-ho a provar.');

  try {
    const reserva = find_('reserves', idReserva);
    if (!reserva) apiError_(404, 'La reserva no existeix.');

    const recollidaText =
      typeof recollida === 'string' && recollida.trim() !== ''
        ? recollida.trim().slice(0, 120)
        : text_(reserva.data_hora_recollida);

    update_('reserves', idReserva, {
      estat: estat,
      data_hora_recollida: recollidaText,
    });

    const material = find_('materials', text_(reserva.id_material)) || {
      id: text_(reserva.id_material),
      nom: text_(reserva.id_material),
      contingut: '',
    };

    if (estat === 'Concedida') {
      notificaAprovacio_(reserva, material, recollidaText);
    } else if (estat === 'Denegada') {
      notificaDenegacio_(reserva, material);
    }

    audit_(usuari, 'validarReserva:' + estat, idReserva, null);
    invalidaCataleg_();
    return true;
  } finally {
    lock.releaseLock();
  }
}

function desarMaterial(material) {
  const usuari = requireAdmin_();
  material = material || {};

  const tipus = requiredText_(material.tipus, 'tipus', 40);
  if (['Recurs Pedagògic', 'Maquinària i Equipament'].indexOf(tipus) < 0) {
    apiError_(422, 'Tipus de material no vàlid.');
  }

  const model = requiredText_(material.modelPrestec, 'modelPrestec', 20);
  if (['Torns', 'Setmanes'].indexOf(model) < 0) {
    apiError_(422, 'Model de préstec no vàlid.');
  }

  const estat = requiredText_(material.estatGeneral, 'estatGeneral', 30);
  if (['Actiu', 'En Manteniment', 'Baixa', 'Esborrany'].indexOf(estat) < 0) {
    apiError_(422, 'Estat del material no vàlid.');
  }

  const fila = {
    id: requiredText_(material.id, 'id', 20),
    nom: requiredText_(material.nom, 'nom', 200),
    tipus: tipus,
    ambit: requiredText_(material.ambit, 'ambit', 80),
    url_imatge: requiredText_(material.urlImatge, 'urlImatge', 600),
    descripcio: optionalText_(material.descripcio, 'descripcio', 2000),
    contingut: optionalText_(material.contingutMaleta, 'contingutMaleta', 4000),
    url_guia: optionalText_(material.urlGuiaDrive, 'urlGuiaDrive', 600),
    model_prestec: model,
    estat_general: estat,
    mostra_contingut: material.mostraContingut === false ? 0 : 1,
    mostra_guia: material.mostraGuia === false ? 0 : 1,
  };

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) apiError_(503, 'El servei està ocupat. Torna-ho a provar.');

  try {
    if (find_('materials', fila.id)) {
      update_('materials', fila.id, fila);
    } else {
      append_('materials', fila);
    }

    audit_(usuari, 'desarMaterial', null, fila.id);
    invalidaCataleg_();
    return materialApi_(fila);
  } finally {
    lock.releaseLock();
  }
}

function eliminarMaterial(id) {
  const usuari = requireAdmin_();
  const idMaterial = requiredText_(id, 'id', 20);

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) apiError_(503, 'El servei està ocupat. Torna-ho a provar.');

  try {
    remove_('materials', idMaterial);
    audit_(usuari, 'eliminarMaterial', null, idMaterial);
    invalidaCataleg_();
    return true;
  } finally {
    lock.releaseLock();
  }
}

function pujarImatge(base64, mime, nom) {
  requireAdmin_();

  const tipus = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  if (!tipus[mime]) apiError_(422, 'Format no permès. Fes servir JPG, PNG o WebP.');

  const net = String(base64 || '').replace(/^data:[^;]+;base64,/, '');
  if (!net) apiError_(422, 'No s\'ha rebut cap imatge.');

  let blob;
  try {
    blob = Utilities.newBlob(Utilities.base64Decode(net), mime, 'mat-' + bin2hex_(8) + '.' + tipus[mime]);
  } catch (error) {
    apiError_(422, 'El fitxer no sembla una imatge vàlida.');
  }

  if (blob.getBytes().length > CRP.maxImageBytes) {
    apiError_(413, 'La imatge pesa massa: el màxim és 3 MB.');
  }

  const folderId = prop_('IMAGE_FOLDER_ID', '');
  let folder;
  if (folderId) {
    folder = DriveApp.getFolderById(folderId);
  } else {
    const folders = DriveApp.getFoldersByName(CRP.imageFolderName);
    folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(CRP.imageFolderName);
  }

  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1200';
}

function executarRecordatoris() {
  const usuari = requireAdmin_();
  return recordatorisIntern_(usuari);
}

function recordatorisIntern_(usuari) {
  const avui = todayIso_();
  const notificacions = rows_('notificacions');
  let processades = 0;
  let enviades = 0;

  rows_('reserves')
    .filter(row => text_(row.estat) === 'Concedida')
    .forEach(reserva => {
      if (!text_(reserva.data_retorn)) return;
      processades += 1;

      const dies = diffDaysFromToday_(text_(reserva.data_retorn));
      if (dies < 0 || dies > 2) return;

      const jaEnviada = notificacions.some(
        notif =>
          text_(notif.id_reserva) === text_(reserva.id_reserva) &&
          text_(notif.tipus) === 'recordatori_retorn' &&
          dateTime_(notif.data_hora).slice(0, 10) === avui
      );
      if (jaEnviada) return;

      const material = find_('materials', text_(reserva.id_material)) || { contingut: '' };
      notificaRecordatori_(reserva, material);
      enviades += 1;
    });

  audit_(usuari || 'sistema', 'recordatoris', null, processades + ' processades, ' + enviades + ' enviades');
  return { processades: processades, enviades: enviades };
}

function exportarCsv() {
  requireAdmin_();
  return exportarCsv_();
}

/**
 * Alternativa per a HtmlService: crea el CSV a Drive i el comparteix només
 * amb l'usuari admin que l'ha demanat. Evita dependre de descàrregues Blob
 * dins de l'iframe.
 */
function exportarCsvUrl() {
  const email = requireAdmin_();
  const csv = exportarCsv_();
  const nom = 'CRP_Inventari_Reserves_' + todayIso_() + '.csv';
  const file = DriveApp.createFile(Utilities.newBlob(csv, 'text/csv', nom));
  file.addViewer(email);
  return file.getUrl();
}

function exportarCsv_() {
  const materials = rows_('materials');
  const reserves = rows_('reserves');

  const linies = ['### PESTANYA 1: MATERIALS ###'];
  linies.push('ID_Material,Nom,Tipus,Ambit,URL_Imatge,Descripcio,Contingut_Maleta,URL_Guia_Drive,Model_Prestec,Estat_General');

  materials.forEach(material => {
    linies.push(
      [
        material.id,
        material.nom,
        material.tipus,
        material.ambit,
        material.url_imatge,
        material.descripcio,
        material.contingut,
        material.url_guia,
        material.model_prestec,
        material.estat_general,
      ]
        .map(csvCell_)
        .join(',')
    );
  });

  linies.push('', '### PESTANYA 3: DISPONIBILITAT_I_RESERVES ###');
  linies.push('ID_Reserva,ID_Material,Tipus,Torn_Assignat,Data_Inici,Data_Fi,Nom_Sollicitant,Centre,Municipi,Correu,Observacions,Estat,Data_Hora_Recollida');

  reserves.forEach(reserva => {
    linies.push(
      [
        reserva.id_reserva,
        reserva.id_material,
        reserva.tipus,
        reserva.torn_assignat,
        reserva.data_inici_setmana,
        reserva.data_fi_setmana,
        reserva.nom_sollicitant,
        reserva.centre,
        reserva.municipi,
        reserva.correu,
        reserva.observacions,
        reserva.estat,
        reserva.data_hora_recollida,
      ]
        .map(csvCell_)
        .join(',')
    );
  });

  return linies.join('\r\n') + '\r\n';
}

function csvCell_(value) {
  let text = String(value === null || value === undefined ? '' : value);
  if (/^[=+\-@]/.test(text)) text = '\'' + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

function materialApi_(row) {
  return {
    id: text_(row.id),
    nom: text_(row.nom),
    tipus: text_(row.tipus),
    ambit: text_(row.ambit),
    urlImatge: text_(row.url_imatge),
    descripcio: text_(row.descripcio),
    contingutMaleta: text_(row.contingut),
    urlGuiaDrive: text_(row.url_guia),
    modelPrestec: text_(row.model_prestec),
    estatGeneral: text_(row.estat_general),
    mostraContingut: bool_(row.mostra_contingut, true),
    mostraGuia: bool_(row.mostra_guia, true),
  };
}

function tornApi_(row) {
  return {
    id: text_(row.id),
    nom: text_(row.nom),
    dataInici: text_(row.data_inici),
    dataFinal: text_(row.data_final),
    dataIniciISO: text_(row.data_inici_iso),
    dataFinalISO: text_(row.data_final_iso),
  };
}

function reservaApi_(row) {
  return {
    idReserva: text_(row.id_reserva),
    idMaterial: text_(row.id_material),
    tipus: text_(row.tipus),
    tornAssignat: text_(row.torn_assignat) || null,
    dataIniciSetmana: text_(row.data_inici_setmana) || null,
    dataFiSetmana: text_(row.data_fi_setmana) || null,
    nomSollicitant: text_(row.nom_sollicitant),
    centreEducatiu: text_(row.centre),
    municipi: text_(row.municipi),
    correu: text_(row.correu),
    observacions: text_(row.observacions),
    estatReserva: text_(row.estat),
    dataHoraRecollida: dateTime_(row.data_hora_recollida) || null,
    dataCreacio: dateTime_(row.data_creacio),
    dataRetornPrevista: text_(row.data_retorn) || null,
  };
}

function notificacioApi_(row) {
  return {
    id: text_(row.id),
    dataHora: dateTime_(row.data_hora),
    tipus: text_(row.tipus),
    destinatari: text_(row.destinatari),
    copia: text_(row.copia) || null,
    assumpte: text_(row.assumpte),
    cos: text_(row.cos),
    idReserva: text_(row.id_reserva),
  };
}

function reservaActiva_(row) {
  const estat = text_(row.estat);
  return estat === 'Concedida' || estat === 'Pendent de Validació';
}
