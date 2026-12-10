// Empaqueta els builds de React en dos fitxers HTML autocontinguts per a
// Google Apps Script (HtmlService no serveix rutes /assets/* com un hosting).
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const arrel = process.cwd();

function trobaHtml(dir, nom) {
  if (!existsSync(dir)) return null;
  for (const entrada of readdirSync(dir)) {
    const ruta = join(dir, entrada);
    const stat = statSync(ruta);
    if (stat.isDirectory()) {
      const trobat = trobaHtml(ruta, nom);
      if (trobat) return trobat;
    } else if (entrada === nom) {
      return ruta;
    }
  }
  return null;
}

function llegeixAsset(assetRoot, referencia) {
  const net = referencia.split('?')[0].replace(/^\//, '');
  return readFileSync(resolve(assetRoot, net), 'utf8');
}

function escapaScript(contingut) {
  return contingut.replace(/<\/script/gi, '<\\/script');
}

function inline(assetRoot, htmlPath, outputPath, esPublic = false) {
  if (!htmlPath || !existsSync(htmlPath)) {
    throw new Error(`Falta ${htmlPath}. Executa abans npm run build:apps-script.`);
  }

  let html = readFileSync(htmlPath, 'utf8');

  if (esPublic) {
    const prohibits = [
      'Gestió Interna',
      'Aprovar i Notificar',
      'Inventari de Materials',
      'Estructura Google Sheets',
      'Executar Trigger',
      'Registre de Notificacions',
      'Torns Pedagògics',
    ];
    for (const paraula of prohibits) {
      if (html.includes(paraula)) {
        throw new Error(`El HTML públic conté "${paraula}"; sembla que hi ha codi del panell.`);
      }
    }
  }

  // Els mòduls precarregats no existeixen dins d'Apps Script.
  html = html.replace(/<link[^>]+rel="modulepreload"[^>]*>\s*/gi, '');

  html = html.replace(
    /<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/gi,
    (_match, href) => `<style>\n${llegeixAsset(assetRoot, href)}\n</style>`
  );

  html = html.replace(
    /<script[^>]*src="([^"]+)"[^>]*><\/script>/gi,
    (_match, src) => `<script type="module">\n${escapaScript(llegeixAsset(assetRoot, src))}\n</script>`
  );

  // Si queda alguna referència a /assets, és un error de build.
  if (/\/assets\//.test(html)) {
    throw new Error('El HTML encara referencia /assets; no es pot publicar a Apps Script.');
  }

  writeFileSync(outputPath, html, 'utf8');
  console.log(`✓ ${outputPath} (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
}

const publicRoot = join(arrel, 'dist/apps-script/public');
const privateRoot = join(arrel, 'dist/apps-script/private');

inline(
  publicRoot,
  trobaHtml(publicRoot, 'index.html'),
  join(arrel, 'apps-script/Index.html'),
  true
);
inline(
  privateRoot,
  trobaHtml(privateRoot, 'admin.html'),
  join(arrel, 'apps-script/Admin.html')
);
