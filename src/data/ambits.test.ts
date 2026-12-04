import { describe, expect, it } from 'vitest';
import { ambitsDeMaterials, normalitzarAmbit } from './ambits';
import { MATERIALS_DEFAULT } from './defaultData';

describe('ambitsDeMaterials', () => {
  it("conserva l'ordre dels àmbits coneguts i afegeix els nous al final", () => {
    const ambits = ambitsDeMaterials([
      ...MATERIALS_DEFAULT,
      { ...MATERIALS_DEFAULT[0], id: 'MAT-099', ambit: 'Ciències naturals' },
      { ...MATERIALS_DEFAULT[1], id: 'MAT-098', ambit: 'Arts' },
    ]);

    expect(ambits).toEqual([
      'Tècnic i audiovisual',
      'Impuls a la lectura',
      'STEAM',
      'Arts',
      'Ciències naturals',
    ]);
  });

  it('ignora els àmbits buits i els duplicats', () => {
    const ambits = ambitsDeMaterials([
      { ...MATERIALS_DEFAULT[0], ambit: '  STEAM  ' },
      { ...MATERIALS_DEFAULT[0], ambit: 'STEAM' },
      { ...MATERIALS_DEFAULT[0], ambit: '   ' },
    ]);

    expect(ambits).toEqual(['STEAM']);
  });
});

describe('normalitzarAmbit', () => {
  it('retalla espais i conserva la forma canònica existent', () => {
    expect(normalitzarAmbit('  Ciències   naturals ', ['Ciències naturals'])).toBe(
      'Ciències naturals'
    );
    expect(normalitzarAmbit('steam', ['STEAM'])).toBe('STEAM');
    expect(normalitzarAmbit('Tecnic i audiovisual', ['Tècnic i audiovisual'])).toBe(
      'Tècnic i audiovisual'
    );
  });

  it('retorna buit si no hi ha cap àmbit', () => {
    expect(normalitzarAmbit('   ')).toBe('');
  });
});
