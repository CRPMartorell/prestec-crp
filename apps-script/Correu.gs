/**
 * Enviament de correu amb Gmail/Workspace.
 *
 * El correu surt del compte que executa l'script (el compte propietari del
 * projecte). El Reply-To apunta a la bústia del CRP perquè les respostes del
 * docent arribin al lloc correcte.
 */

function enviarCorreu_(destinatari, assumpte, cos, copia) {
  const opcions = {
    to: destinatari,
    subject: String(assumpte || '').replace(/[\r\n]+/g, ' ').trim(),
    body: cos,
    name: CRP.remitentName,
    replyTo: prop_('CORREU_CRP', CRP.correuCrp),
  };

  if (copia && copia !== destinatari) {
    opcions.cc = copia;
  }

  MailApp.sendEmail(opcions);
}

function notifica_(tipus, destinatari, assumpte, cos, idReserva, copia) {
  append_('notificacions', {
    id: 'NOTIF-' + Utilities.formatDate(new Date(), timezone_(), 'yyyyMMddHHmmss') + '-' + bin2hex_(3),
    data_hora: nowIso_(),
    tipus: tipus,
    destinatari: destinatari,
    copia: copia || '',
    assumpte: assumpte,
    cos: cos,
    id_reserva: idReserva || '',
  });

  try {
    enviarCorreu_(destinatari, assumpte, cos, copia || null);
    return true;
  } catch (error) {
    // No fem fallar la reserva si el correu falla: queda el registre i el CRP
    // pot reenviar-lo manualment. L'error és visible als logs d'Apps Script.
    console.error('No s\'ha pogut enviar el correu a ' + destinatari + ': ' + error);
    return false;
  }
}

function notificaAvisCrp_(reserva, material) {
  const periode = reserva.torn_assignat
    ? 'Torn ' + reserva.torn_assignat
    : reserva.data_inici_setmana + ' fins ' + reserva.data_fi_setmana;

  notifica_(
    'avis_crp',
    prop_('CORREU_CRP', CRP.correuCrp),
    'Nova sol·licitud de préstec: ' + material.id + ' - ' + reserva.centre,
    'S\'ha rebut una nova petició de préstec:\n\n' +
      '• Codi reserva: ' + reserva.id_reserva + '\n' +
      '• Material: ' + material.nom + ' (' + material.id + ')\n' +
      '• Sol·licitant: ' + reserva.nom_sollicitant + '\n' +
      '• Centre: ' + reserva.centre + ' (' + reserva.municipi + ')\n' +
      '• Període: ' + periode + '\n' +
      '• Contacte: ' + reserva.correu + '\n\n' +
      'Accedeix al panell del CRP per validar-la.',
    reserva.id_reserva,
    reserva.correu
  );
}

function notificaAprovacio_(reserva, material, recollida) {
  notifica_(
    'aprovacio_usuari',
    reserva.correu,
    'Confirmació de Reserva i Acord de Recollida - CRP',
    'Hola ' + reserva.nom_sollicitant + ',\n\n' +
      'La teva sol·licitud de préstec per al material (' + material.nom + ' - ' + material.id + ') ha estat APROVADA.\n\n' +
      '• Codi de reserva: ' + reserva.id_reserva + '\n' +
      '• Data i hora prevista de recollida: ' + (recollida || 'A concretar amb el CRP') + '\n\n' +
      'Atentament,\nEquip del Centre de Recursos Pedagògics',
    reserva.id_reserva
  );
}

function notificaDenegacio_(reserva, material) {
  notifica_(
    'denegacio_usuari',
    reserva.correu,
    'Sol·licitud no disponible - CRP',
    'Hola ' + reserva.nom_sollicitant + ',\n\n' +
      'Et comuniquem que la sol·licitud ' + reserva.id_reserva + ' per a ' + material.nom + ' (' + material.id + ') no s\'ha pogut concedir.\n\n' +
      'Pots consultar altres torns al catàleg.\n\nEquip del CRP',
    reserva.id_reserva
  );
}

function notificaRecordatori_(reserva, material) {
  notifica_(
    'recordatori_retorn',
    reserva.correu,
    'Recordatori: finalització del préstec de ' + reserva.id_material,
    'Hola ' + reserva.nom_sollicitant + ',\n\n' +
      'Et recordem que el préstec de ' + reserva.id_material + ' finalitza el ' + reserva.data_retorn + '.\n\n' +
      'Contingut a revisar:\n' + (material.contingut || '') + '\n\n' +
      'Equip del Centre de Recursos Pedagògics',
    reserva.id_reserva
  );
}
