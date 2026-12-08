import { describe, it, expect } from 'vitest';

import { METAREA_VI_ZONE_LABELS, metareaZoneLabel } from './zones';

describe('METAREA VI zone catalog', () => {
  it('has the 14 codes alerts-service stores, in the bulletin’s order', () => {
    expect(Object.keys(METAREA_VI_ZONE_LABELS)).toEqual([
      'RIO_DE_LA_PLATA',
      'A',
      'B',
      'C',
      'D',
      'E',
      'F',
      'G',
      'NORTE',
      'CENTRO_OESTE',
      'CENTRO_ESTE',
      'SUR_OESTE',
      'SUR_ESTE',
      'DRAKE',
    ]);
  });

  it('labels the coastal zones with their SHN names', () => {
    expect(metareaZoneLabel('C')).toBe('C (PENÍNSULA DE VALDÉS)');
    expect(metareaZoneLabel('F')).toBe('F (COSTA DE FIN DEL MUNDO)');
    expect(metareaZoneLabel('SUR_OESTE')).toBe('SUR OESTE');
  });

  it('returns an unknown code unchanged, including inherited property names', () => {
    expect(metareaZoneLabel('ZONA_NUEVA')).toBe('ZONA_NUEVA');
    expect(metareaZoneLabel('toString')).toBe('toString');
  });
});
