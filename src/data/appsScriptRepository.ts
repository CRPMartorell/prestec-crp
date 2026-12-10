import { Material, Reserva, EstatReserva } from '../types/crp';
import {
  CatalegPublic,
  CrpRepository,
  ErrorApi,
  NovaReserva,
  Panell,
  ResultatRecordatoris,
} from './CrpRepository';

/**
 * Pont entre el React i les funcions globals d'Apps Script.
 *
 * Quan la pàgina es serveix des d'HtmlService, `google.script.run` ja és al
 * mateix origen i no cal cap fetch ni cap CORS. Fora d'Apps Script, aquesta
 * classe no s'ha d'instanciar.
 */

interface GoogleRunner {
  withSuccessHandler(handler: (value: unknown) => void): GoogleRunner;
  withFailureHandler(handler: (error: unknown) => void): GoogleRunner;
  [name: string]: unknown;
}

interface GoogleGlobal {
  script?: {
    run?: GoogleRunner;
  };
}

function runner_(): GoogleRunner {
  const google = (globalThis as { google?: GoogleGlobal }).google;
  const run = google?.script?.run;
  if (!run) {
    throw new ErrorApi(
      "Aquesta pàgina no s'està executant dins de Google Apps Script.",
      0
    );
  }
  return run;
}

function errorApi_(error: unknown): ErrorApi {
  const raw =
    error && typeof error === 'object' && 'message' in error
      ? String((error as { message: unknown }).message)
      : String(error ?? 'Error del servidor');

  const match = /^(\d{3})\|([\s\S]+)$/.exec(raw);
  if (match) {
    return new ErrorApi(match[2], Number(match[1]));
  }

  return new ErrorApi(raw || 'Error del servidor', 0);
}

function base64DeFitxer_(fitxer: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const coma = result.indexOf(',');
      resolve(coma >= 0 ? result.slice(coma + 1) : result);
    };
    reader.onerror = () => reject(new ErrorApi("No s'ha pogut llegir la imatge.", 0));
    reader.readAsDataURL(fitxer);
  });
}

export class AppsScriptRepository implements CrpRepository {
  private cridar<T>(nom: string, ...args: unknown[]): Promise<T> {
    const run = runner_();

    return new Promise<T>((resolve, reject) => {
      const ambExit = run.withSuccessHandler(value => resolve(value as T));
      const ambError = ambExit.withFailureHandler(error => reject(errorApi_(error)));
      const metode = ambError[nom];

      if (typeof metode !== 'function') {
        reject(new ErrorApi("Funció d'Apps Script no trobada: " + nom, 0));
        return;
      }

      (metode as (...parametres: unknown[]) => void)(...args);
    });
  }

  carregarCataleg(): Promise<CatalegPublic> {
    return this.cridar<CatalegPublic>('getCataleg');
  }

  carregarPanell(): Promise<Panell> {
    return this.cridar<Panell>('getPanell');
  }

  crearReserva(dades: NovaReserva): Promise<Reserva> {
    return this.cridar<Reserva>('crearReserva', dades);
  }

  async validarReserva(id: string, estat: EstatReserva, recollida?: string): Promise<void> {
    await this.cridar<boolean>('validarReserva', id, estat, recollida ?? null);
  }

  async desarMaterial(material: Material): Promise<void> {
    await this.cridar<Material>('desarMaterial', material);
  }

  async eliminarMaterial(id: string): Promise<void> {
    await this.cridar<boolean>('eliminarMaterial', id);
  }

  async pujarImatge(fitxer: File): Promise<string> {
    const base64 = await base64DeFitxer_(fitxer);
    return this.cridar<string>('pujarImatge', base64, fitxer.type, fitxer.name);
  }

  executarRecordatoris(): Promise<ResultatRecordatoris> {
    return this.cridar<ResultatRecordatoris>('executarRecordatoris');
  }

  exportarCsv(): Promise<string> {
    return this.cridar<string>('exportarCsv');
  }

  exportarCsvUrl(): Promise<string> {
    return this.cridar<string>('exportarCsvUrl');
  }

  sessioActual(): Promise<{ autenticat: boolean; correu: string | null }> {
    return this.cridar<{ autenticat: boolean; correu: string | null }>('getSessio');
  }
}
