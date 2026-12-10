import { afterEach, describe, expect, it } from 'vitest';
import { AppsScriptRepository } from './appsScriptRepository';
import { CatalegPublic } from './CrpRepository';

type Handler = (nom: string, args: unknown[]) => unknown;

function instalarGoogle(handler: Handler): void {
  const runner: Record<string, unknown> = {};
  let proxy: Record<string, unknown>;

  runner.withSuccessHandler = (callback: (value: unknown) => void) => {
    runner._exit = callback;
    return proxy;
  };
  runner.withFailureHandler = (callback: (error: unknown) => void) => {
    runner._error = callback;
    return proxy;
  };

  proxy = new Proxy(runner, {
    get(target, prop: string) {
      if (prop in target) return target[prop];
      return (...args: unknown[]) => {
        try {
          const resultat = handler(prop, args);
          (target._exit as (value: unknown) => void)?.(resultat);
        } catch (error) {
          (target._error as (error: unknown) => void)?.(error);
        }
      };
    },
  });

  (globalThis as { google?: unknown }).google = { script: { run: proxy } };
}

afterEach(() => {
  delete (globalThis as { google?: unknown }).google;
});

describe('AppsScriptRepository', () => {
  it('retorna el catàleg que envia Apps Script', async () => {
    const cataleg: CatalegPublic = {
      materials: [],
      torns: [],
      ocupacio: {},
      setmanesOcupades: {},
    };
    instalarGoogle(() => cataleg);

    await expect(new AppsScriptRepository().carregarCataleg()).resolves.toEqual(cataleg);
  });

  it('converteix el prefix de codi dels errors en ErrorApi', async () => {
    instalarGoogle(() => {
      throw new Error('409|Aquest torn acaba d’ocupar-se.');
    });

    await expect(
      new AppsScriptRepository().validarReserva('RES-2026-001', 'Concedida')
    ).rejects.toMatchObject({
      message: 'Aquest torn acaba d’ocupar-se.',
      codi: 409,
    });
  });
});
