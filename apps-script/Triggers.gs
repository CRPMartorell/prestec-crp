/**
 * Tasca diària de recordatoris. S'instal·la una sola vegada des de l'editor
 * d'Apps Script o cridant `instalarRecordatoris()` amb un compte admin.
 */

function instalarRecordatoris() {
  requireAdmin_();

  const existents = ScriptApp.getProjectTriggers().filter(
    trigger => trigger.getHandlerFunction() === 'recordatorisDiaris'
  );

  if (existents.length > 0) {
    return { creat: false, missatge: 'El trigger de recordatoris ja existeix.' };
  }

  ScriptApp.newTrigger('recordatorisDiaris')
    .timeBased()
    .atHour(8)
    .everyDays(1)
    .inTimezone(CRP.timezone)
    .create();

  return { creat: true, missatge: 'Trigger diari creat a les 08:00 (' + CRP.timezone + ').' };
}

/**
 * Funció que executa el trigger. No passa per requireAdmin_ perquè els
 * triggers no tenen un usuari actiu; s'executa amb el compte propietari.
 */
function recordatorisDiaris() {
  const resultat = recordatorisIntern_('sistema');
  console.log(
    'Recordatoris: ' + resultat.processades + ' processats, ' + resultat.enviades + ' enviats.'
  );
  return resultat;
}
