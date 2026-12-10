import React from 'react';
import { CrpProvider } from './context/CrpContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { PublicCatalog } from './components/public/PublicCatalog';
import { AppsScriptRepository } from './data/appsScriptRepository';

const repository = new AppsScriptRepository();

/**
 * Catàleg públic servit per Google Apps Script. És el mateix UI que la versió
 * HTTP, però les dades arriben de `google.script.run` i d'un Google Sheets.
 */
export default function AppPublicAppsScript() {
  return (
    <CrpProvider repository={repository} mode="public">
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        <Header />
        <main className="flex-1">
          <PublicCatalog />
        </main>
        <Footer variant="public" />
      </div>
    </CrpProvider>
  );
}
