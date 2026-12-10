/**
 * Configuració i utilitats bàsiques de l'aplicació CRP a Google Workspace.
 *
 * Les dades viuen en un Google Sheets privat. Les propietats del script
 * (Project Settings > Script properties) són l'equivalent al config.php:
 *
 *   SPREADSHEET_ID  ID del full de càlcul (obligatori)
 *   ADMIN_DOMAIN    domini(s) del CRP, separats per comes (per defecte xtec.cat)
 *   CORREU_CRP      bústia que rep els avisos i Reply-To
 *   IMAGE_FOLDER_ID carpeta de Drive per a les imatges (opcional)
 */

const CRP = {
  timezone: 'Europe/Madrid',
  adminDomain: 'xtec.cat',
  correuCrp: 'crp-martorell@xtec.cat',
  remitentName: 'CRP Baix Llobregat VII',
  imageFolderName: 'CRP Préstec - Imatges',
  maxImageBytes: 3 * 1024 * 1024,
};

const SHEETS = {
  materials: {
    name: 'Materials',
    id: 'id',
    columns: [
      'id',
      'nom',
      'tipus',
      'ambit',
      'url_imatge',
      'descripcio',
      'contingut',
      'url_guia',
      'model_prestec',
      'estat_general',
      'mostra_contingut',
      'mostra_guia',
    ],
  },
  torns: {
    name: 'Torns',
    id: 'id',
    columns: ['id', 'nom', 'data_inici', 'data_final', 'data_inici_iso', 'data_final_iso'],
  },
  reserves: {
    name: 'Reserves',
    id: 'id_reserva',
    columns: [
      'id_reserva',
      'id_material',
      'tipus',
      'torn_assignat',
      'data_inici_setmana',
      'data_fi_setmana',
      'nom_sollicitant',
      'centre',
      'municipi',
      'correu',
      'observacions',
      'estat',
      'data_hora_recollida',
      'data_creacio',
      'data_retorn',
    ],
  },
  notificacions: {
    name: 'Notificacions',
    id: 'id',
    columns: ['id', 'data_hora', 'tipus', 'destinatari', 'copia', 'assumpte', 'cos', 'id_reserva'],
  },
  registre: {
    name: 'Registre',
    id: 'id',
    columns: ['id', 'data_hora', 'correu', 'accio', 'id_reserva', 'detall'],
  },
  config: {
    name: 'Config',
    id: 'clau',
    columns: ['clau', 'valor'],
  },
};

function prop_(key, fallback) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  return value === null || value === '' ? fallback : value;
}

function timezone_() {
  return prop_('TZ', CRP.timezone);
}

function spreadsheet_() {
  const id = prop_('SPREADSHEET_ID', '');
  if (!id) {
    throw new Error(
      'Falta la propietat SPREADSHEET_ID. Obre Project Settings > Script properties i enganxa-hi l\'ID del full de càlcul.'
    );
  }
  return SpreadsheetApp.openById(id);
}

function sheet_(key) {
  const def = SHEETS[key];
  if (!def) throw new Error('Taula desconeguda: ' + key);

  const ss = spreadsheet_();
  let sheet = ss.getSheetByName(def.name);
  if (!sheet) {
    sheet = ss.insertSheet(def.name);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(def.columns);
    sheet.getRange(1, 1, 1, def.columns.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function rows_(key) {
  const sheet = sheet_(key);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const values = sheet.getRange(1, 1, lastRow, sheet.getLastColumn()).getValues();
  const headers = values.shift().map(header => String(header).trim());
  const rows = [];

  values.forEach(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    if (String(obj[SHEETS[key].id] ?? '').trim() !== '') rows.push(obj);
  });

  return rows;
}

function find_(key, id) {
  const def = SHEETS[key];
  return rows_(key).find(row => text_(row[def.id]) === text_(id)) || null;
}

function append_(key, obj) {
  const def = SHEETS[key];
  const sheet = sheet_(key);
  sheet.appendRow(def.columns.map(column => (obj[column] === undefined ? '' : obj[column])));
}

function update_(key, id, patch) {
  const def = SHEETS[key];
  const sheet = sheet_(key);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;

  const values = sheet.getRange(1, 1, lastRow, sheet.getLastColumn()).getValues();
  const headers = values[0].map(header => String(header).trim());
  const idIndex = headers.indexOf(def.id);
  if (idIndex < 0) throw new Error('La columna ' + def.id + ' no existeix a ' + def.name);

  for (let row = 1; row < values.length; row += 1) {
    if (text_(values[row][idIndex]) !== text_(id)) continue;

    def.columns.forEach((column, index) => {
      if (Object.prototype.hasOwnProperty.call(patch, column)) {
        values[row][index] = patch[column];
      }
    });

    sheet.getRange(row + 1, 1, 1, headers.length).setValues([values[row]]);
    return true;
  }

  return false;
}

function remove_(key, id) {
  const def = SHEETS[key];
  const sheet = sheet_(key);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;

  const values = sheet.getRange(1, 1, lastRow, sheet.getLastColumn()).getValues();
  const headers = values[0].map(header => String(header).trim());
  const idIndex = headers.indexOf(def.id);

  for (let row = 1; row < values.length; row += 1) {
    if (text_(values[row][idIndex]) !== text_(id)) continue;
    sheet.deleteRow(row + 1);
    return true;
  }

  return false;
}

function configGet_(key, fallback) {
  const row = find_('config', key);
  return row ? text_(row.valor) : fallback;
}

function configSet_(key, value) {
  if (find_('config', key)) {
    update_('config', key, { valor: value });
  } else {
    append_('config', { clau: key, valor: value });
  }
}

function nextReservaId_() {
  const year = Number(Utilities.formatDate(new Date(), timezone_(), 'yyyy'));
  const current = Number(configGet_('reserva_counter', '0')) || 0;
  const next = current + 1;
  configSet_('reserva_counter', String(next));
  return 'RES-' + year + '-' + String(next).padStart(3, '0');
}

function audit_(email, accio, idReserva, detall) {
  append_('registre', {
    id: bin2hex_(8),
    data_hora: nowIso_(),
    correu: email,
    accio: accio,
    id_reserva: idReserva || '',
    detall: detall || '',
  });
}

function invalidaCataleg_() {
  CacheService.getScriptCache().remove('crp_cataleg');
}

function bin2hex_(length) {
  return Utilities.getUuid()
    .replace(/-/g, '')
    .slice(0, Math.max(1, length * 2));
}

function text_(value) {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    return Utilities.formatDate(value, timezone_(), 'yyyy-MM-dd');
  }
  return String(value).trim();
}

function dateTime_(value) {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    return Utilities.formatDate(value, timezone_(), "yyyy-MM-dd'T'HH:mm:ssXXX");
  }
  return String(value).trim();
}

function bool_(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback;
  if (value === true || Number(value) === 1) return true;
  return ['true', '1', 'si', 'sí', 'yes'].indexOf(String(value).toLowerCase()) >= 0;
}

function todayIso_() {
  return Utilities.formatDate(new Date(), timezone_(), 'yyyy-MM-dd');
}

function nowIso_() {
  return Utilities.formatDate(new Date(), timezone_(), "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function dateFromIso_(iso) {
  const parts = String(iso).split('-').map(Number);
  if (parts.length !== 3 || parts.some(part => !Number.isFinite(part))) {
    throw new Error('Data no vàlida: ' + iso);
  }
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
}

function addDaysIso_(iso, days) {
  const date = dateFromIso_(iso);
  date.setDate(date.getDate() + days);
  return Utilities.formatDate(date, timezone_(), 'yyyy-MM-dd');
}

function isWeekendIso_(iso) {
  const day = dateFromIso_(iso).getDay();
  return day === 0 || day === 6;
}

function diffDaysFromToday_(iso) {
  const today = dateFromIso_(todayIso_());
  const target = dateFromIso_(iso);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function requireAdmin_() {
  const email = String(Session.getActiveUser().getEmail() || '')
    .trim()
    .toLowerCase();

  if (!email) {
    apiError_(401, 'Cal iniciar sessió amb un compte de Google del CRP.');
  }

  const configured = prop_('ADMIN_DOMAIN', CRP.adminDomain);
  const domains = configured
    .split(',')
    .map(domain => domain.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);

  if (domains.length === 0) {
    apiError_(500, 'Falta configurar ADMIN_DOMAIN a les propietats del script.');
  }

  const emailDomain = email.split('@').pop();
  if (domains.indexOf(emailDomain) < 0) {
    apiError_(403, 'Aquest compte no pertany al domini del CRP.');
  }

  return email;
}

function apiError_(code, message) {
  const error = new Error(code + '|' + message);
  error.codi = code;
  throw error;
}

function requiredText_(value, field, maxLength) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text === '') apiError_(422, 'El camp ' + field + ' és obligatori.');
  if (text.length > maxLength) apiError_(422, 'El camp ' + field + ' és massa llarg.');
  return text;
}

function optionalText_(value, field, maxLength) {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'string') apiError_(422, 'El camp ' + field + ' ha de ser text.');
  const text = value.trim();
  if (text.length > maxLength) apiError_(422, 'El camp ' + field + ' és massa llarg.');
  return text;
}

function validEmail_(value) {
  const email = String(value || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    apiError_(422, 'El correu no és vàlid.');
  }
  return email;
}
