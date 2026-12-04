import type { Material } from '../types/crp';

/**
 * Àmbits històrics del catàleg. No són una llista tancada: només serveixen
 * per mantenir l'ordre dels àmbits que ja existien. La llista real es calcula
 * a partir dels materials (vegeu `ambitsDeMaterials`).
 */
export const AMBIITS = ['Tècnic i audiovisual', 'Impuls a la lectura', 'STEAM'] as const;

/**
 * Retorna els àmbits que fan servir els materials, sense duplicats ni buits.
 * Els àmbits històrics conserven el seu ordre; els nous s'afegeixen al final
 * per ordre alfabètic.
 */
export function ambitsDeMaterials(
  materials: ReadonlyArray<Pick<Material, 'ambit'>>
): string[] {
  const usats = new Set(
    materials
      .map(material => material.ambit.trim())
      .filter(ambit => ambit !== '')
  );

  const coneguts = AMBIITS.filter(ambit => usats.has(ambit));
  const nous = [...usats]
    .filter(ambit => !(AMBIITS as readonly string[]).includes(ambit))
    .sort((a, b) => a.localeCompare(b, 'ca'));

  return [...coneguts, ...nous];
}

/**
 * Neteja un àmbit escrit a mà: trim, espais múltiples i, si ja existeix un
 * àmbit equivalent sense tenir en compte majúscules, minúscules o accents,
 * retorna la forma canònica que ja es fa servir.
 */
export function normalitzarAmbit(valor: string, existents: readonly string[] = []): string {
  const net = valor.trim().replace(/\s+/g, ' ');
  if (net === '') return '';

  const coincidencia = existents.find(
    ambit => ambit.localeCompare(net, 'ca', { sensitivity: 'base' }) === 0
  );

  return coincidencia ?? net;
}
