import React from 'react';
import { CrpProvider, useCrp } from './context/CrpContext';
import { PrivateHeader } from './components/PrivateHeader';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AppsScriptRepository } from './data/appsScriptRepository';

const repository = new AppsScriptRepository();

const PrivateShell: React.FC = () => {
  const { autenticat, carregant, error } = useCrp();

  if (carregant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-sm text-slate-500">Carregant el panell…</p>
      </div>
    );
  }

  if (!autenticat) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
          <h1 className="text-lg font-extrabold text-slate-900 mb-2">Accés restringit</h1>
          <p className="text-sm text-slate-600 mb-4">
            Cal un compte de Google del domini del CRP per accedir al panell.
          </p>
          {error && <p className="text-xs text-rose-600 mb-4">{error}</p>}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl"
          >
            Torna-ho a provar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <PrivateHeader />
      <main className="flex-1">
        <AdminDashboard />
      </main>
      <Footer variant="private" />
    </div>
  );
};

/**
 * Panell intern servit per Google Apps Script. No hi ha formulari de
 * contrasenya: l'accés es controla amb el compte de Google i el desplegament
 * «Només domini».
 */
export default function AppPrivateAppsScript() {
  return (
    <CrpProvider repository={repository} mode="private">
      <PrivateShell />
    </CrpProvider>
  );
}
