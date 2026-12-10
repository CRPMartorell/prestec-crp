/**
 * Dades inicials (materials i torns) per crear el full de càlcul.
 * Generat a partir de server/data/seed.json; no inclou reserves ni PII.
 */

const SEED_MATERIALS = [
  {
    "id": "MAT-001",
    "nom": "De l'hort a casa",
    "tipus": "Recurs Pedagògic",
    "ambit": "STEAM",
    "urlImatge": "https://images.unsplash.com/photo-1592417817098-8f3d6910985b?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Maleta pedagògica sobre l'hort escolar i la sostenibilitat mediambiental per a Educació Primària i 1r cicle d'ESO.",
    "contingutMaleta": "5 guies docents de camp, 8 kits de llavors ecològiques variades, 10 eines petites de jardineria infantil, quadern de camp plastificat, microscopi de camp portàtil.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1DeLHortACasa_Dossier_CRP/view?usp=sharing",
    "modelPrestec": "Torns",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  },
  {
    "id": "MAT-002",
    "nom": "Nanokit",
    "tipus": "Recurs Pedagògic",
    "ambit": "STEAM",
    "urlImatge": "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Material experimental per introduir la nanociència, els nanomaterials i la tecnologia d'escala molecular a l'aula.",
    "contingutMaleta": "Superfícies superhidròfobes, mostres de filferro amb memòria de forma (nitinol), ferrofluid magnètic amb imants de neodimi, caixes Petri, 6 làmines explicatives.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1Nanokit_Propostes_Didactiques/view?usp=sharing",
    "modelPrestec": "Torns",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  },
  {
    "id": "MAT-003",
    "nom": "El diari de l'Arlet",
    "tipus": "Recurs Pedagògic",
    "ambit": "Impuls a la lectura",
    "urlImatge": "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Projecte interdisciplinari sobre la transició ecològica, canvi climàtic i energies renovables a través de la narrativa infantil.",
    "contingutMaleta": "25 exemplars del conte El diari de l'Arlet, 4 plaques solars fotovoltaiques didàctiques amb motor i molinet, anemòmetre infantil, joc cooperatiu de taula.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1Arlet_Guia_Energies_Renovables/view?usp=sharing",
    "modelPrestec": "Torns",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  },
  {
    "id": "MAT-004",
    "nom": "Maleta Robòtica Bee-Bot & Blue-Bot",
    "tipus": "Recurs Pedagògic",
    "ambit": "STEAM",
    "urlImatge": "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Kit per treballar l'orientació espacial, la seqüenciació i el pensament computacional a Educació Infantil i Cicle Inicial.",
    "contingutMaleta": "6 robots Bee-Bot recarregables, base d'estació de càrrega múltiple, 4 tapissos temàtics (Lletres, Ciutat, Geometria i Illa del Tresor), targetes de comandaments.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1BeeBot_Activitats_Infantil_Primaria/view?usp=sharing",
    "modelPrestec": "Torns",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  },
  {
    "id": "MAT-005",
    "nom": "Kit Makey Makey & Creació Interactiva",
    "tipus": "Recurs Pedagògic",
    "ambit": "STEAM",
    "urlImatge": "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Dispositiu per connectar objectes quotidians conductors amb programació Scratch per crear instruments, comandaments i experiments.",
    "contingutMaleta": "8 plaques Makey Makey Classic amb cable USB, 48 cables de cocodril de colors, cablejats jumper, rotllos de cinta de coure conductora, dossier didàctic de reptes.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1MakeyMakey_Reptes_Musica_Ciencia/view?usp=sharing",
    "modelPrestec": "Torns",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  },
  {
    "id": "MAT-006",
    "nom": "Maleta Arqueologia i Evolució Humana",
    "tipus": "Recurs Pedagògic",
    "ambit": "STEAM",
    "urlImatge": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Rèpliques exactes de cranis d'homínids, fòssils i eines de sílex per a la investigació històrica i paleontològica a secundària.",
    "contingutMaleta": "5 rèpliques de cranis (Australopithecus, H. habilis, H. erectus, Neanderthal, Sapiens), fòssils minerals, eines lítiques de pedra tallada, fitxes de datació i mesura.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1Arqueologia_Hominitzacio_Guia/view?usp=sharing",
    "modelPrestec": "Torns",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  },
  {
    "id": "MAQ-001",
    "nom": "Impressora 3D Ender 3 Pro Didàctica",
    "tipus": "Maquinària i Equipament",
    "ambit": "Tècnic i audiovisual",
    "urlImatge": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Equip complet d'impressió 3D FDM per a projectes tecnològics, disseny CAD amb Tinkercad i prototipatge escolar.",
    "contingutMaleta": "Impressora 3D muntada i calibrada, 1 bobina de filament PLA biodegradable (1 kg), alicates de tall, espàtula metàl·lica, targeta micro-SD amb adaptador USB i perfils de Cura.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1Manual_Ender3_Seguretat_Escolar/view?usp=sharing",
    "modelPrestec": "Setmanes",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  },
  {
    "id": "MAQ-002",
    "nom": "Set Audiovisual: Croma i Il·luminació LED",
    "tipus": "Maquinària i Equipament",
    "ambit": "Tècnic i audiovisual",
    "urlImatge": "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Kit portàtil d'estudi de gravació per a telenotícies escolars, podcasts en vídeo i efectes especials de croma verd.",
    "contingutMaleta": "Fons verd desplegable autoportant de 2x1.5m, 2 focus LED bicolors amb trípodes regulables, micròfon sense fil corbater (USB-C/Lightning), bossa resistent de transport.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1Croma_Guia_Edicio_Video_Escolar/view?usp=sharing",
    "modelPrestec": "Setmanes",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  },
  {
    "id": "MAQ-003",
    "nom": "Talladora i Plòter de Vinil Silhouette Cameo",
    "tipus": "Maquinària i Equipament",
    "ambit": "Tècnic i audiovisual",
    "urlImatge": "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Màquina de tall de precisió per a vinil adhesiu, cartolines, vinil tèxtil per a samarretes i retolació de projectes del centre.",
    "contingutMaleta": "Plòter Silhouette Cameo 4, manta de tall adhesiva 30x30cm, ganiveta auto-ajustable, ganivet de pelat, cables d'alimentació i connexió USB, mostres de vinil.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1Silhouette_Guia_Tall_Vinil/view?usp=sharing",
    "modelPrestec": "Setmanes",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  },
  {
    "id": "MAQ-004",
    "nom": "Kit 4 Ulleres Realitat Virtual Meta Quest",
    "tipus": "Maquinària i Equipament",
    "ambit": "Tècnic i audiovisual",
    "urlImatge": "https://images.unsplash.com/photo-1622979135225-d2ba269bc1df?auto=format&fit=crop&w=800&q=80",
    "descripcio": "Equipament immersiu per a visites virtuals a museus, viatges espacials, anatomia humana i entorns 3D per a l'alumnat.",
    "contingutMaleta": "4 visors VR autònoms amb corretges confort, 8 comandaments tàctils amb piles recarregables, carregador múltiple de 4 ports USB-C, maleta rígida antichoc.",
    "urlGuiaDrive": "https://drive.google.com/file/d/1VisorsVR_Guia_Us_Didactic_CRP/view?usp=sharing",
    "modelPrestec": "Setmanes",
    "estatGeneral": "Actiu",
    "mostraContingut": true,
    "mostraGuia": true
  }
];

const SEED_TORNS = [
  {
    "id": "T-01",
    "nom": "1r Torn",
    "dataInici": "14/09/2026",
    "dataFinal": "23/10/2026",
    "dataIniciISO": "2026-09-14",
    "dataFinalISO": "2026-10-23"
  },
  {
    "id": "T-02",
    "nom": "2n Torn",
    "dataInici": "02/11/2026",
    "dataFinal": "14/12/2026",
    "dataIniciISO": "2026-11-02",
    "dataFinalISO": "2026-12-14"
  },
  {
    "id": "T-03",
    "nom": "3r Torn",
    "dataInici": "08/01/2027",
    "dataFinal": "10/02/2027",
    "dataIniciISO": "2027-01-08",
    "dataFinalISO": "2027-02-10"
  },
  {
    "id": "T-04",
    "nom": "4t Torn",
    "dataInici": "15/02/2027",
    "dataFinal": "19/03/2027",
    "dataIniciISO": "2027-02-15",
    "dataFinalISO": "2027-03-19"
  },
  {
    "id": "T-05",
    "nom": "5è Torn",
    "dataInici": "01/04/2027",
    "dataFinal": "07/05/2027",
    "dataIniciISO": "2027-04-01",
    "dataFinalISO": "2027-05-07"
  },
  {
    "id": "T-06",
    "nom": "6è Torn",
    "dataInici": "12/05/2027",
    "dataFinal": "16/06/2027",
    "dataIniciISO": "2027-05-12",
    "dataFinalISO": "2027-06-16"
  }
];

/**
 * Crea les pestanyes que falten i omple materials i torns si estan buits.
 * S'executa una sola vegada des de l'editor d'Apps Script.
 */
function inicialitzarFull() {
  Object.keys(SHEETS).forEach(sheet_);

  if (rows_('materials').length === 0) {
    SEED_MATERIALS.forEach(material => {
      append_('materials', {
        id: material.id,
        nom: material.nom,
        tipus: material.tipus,
        ambit: material.ambit,
        url_imatge: material.urlImatge,
        descripcio: material.descripcio,
        contingut: material.contingutMaleta,
        url_guia: material.urlGuiaDrive,
        model_prestec: material.modelPrestec,
        estat_general: material.estatGeneral,
        mostra_contingut: material.mostraContingut === false ? 0 : 1,
        mostra_guia: material.mostraGuia === false ? 0 : 1,
      });
    });
  }

  if (rows_('torns').length === 0) {
    SEED_TORNS.forEach(torn => {
      append_('torns', {
        id: torn.id,
        nom: torn.nom,
        data_inici: torn.dataInici,
        data_final: torn.dataFinal,
        data_inici_iso: torn.dataIniciISO,
        data_final_iso: torn.dataFinalISO,
      });
    });
  }

  if (!find_('config', 'reserva_counter')) {
    configSet_('reserva_counter', '0');
  }

  return {
    materials: rows_('materials').length,
    torns: rows_('torns').length,
    missatge: 'Estructura preparada. Revisa les propietats i desplega les dues web apps.',
  };
}
