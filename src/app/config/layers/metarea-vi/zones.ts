/**
 * METAREA VI zone codes, as alerts-service stores them on an alert
 * (`Zonas_metarea`), and the label users see for each: the SHN name, the same
 * text the layer draws on the map (`public/geo/metarea-vi.json`). The order is
 * the bulletin's. alerts-service owns both; if a zone is renamed there, the
 * vendored GeoJSON and this table change together.
 */
export const METAREA_VI_ZONE_LABELS = {
  RIO_DE_LA_PLATA: 'RÍO DE LA PLATA',
  A: 'A (MAR DEL PLATA)',
  B: 'B (RINCÓN BAHÍA BLANCA)',
  C: 'C (PENÍNSULA DE VALDÉS)',
  D: 'D (GOLFO SAN JORGE)',
  E: 'E (PATAGONIA SUR)',
  F: 'F (COSTA DE FIN DEL MUNDO)',
  G: 'G (ISLAS MALVINAS)',
  NORTE: 'NORTE',
  CENTRO_OESTE: 'CENTRO OESTE',
  CENTRO_ESTE: 'CENTRO ESTE',
  SUR_OESTE: 'SUR OESTE',
  SUR_ESTE: 'SUR ESTE',
  DRAKE: 'DRAKE',
} as const satisfies Record<string, string>;

export type MetareaZoneCode = keyof typeof METAREA_VI_ZONE_LABELS;

function isMetareaZoneCode(code: string): code is MetareaZoneCode {
  return Object.hasOwn(METAREA_VI_ZONE_LABELS, code);
}

/** The zone's label; a code this table does not know is shown as is. */
export function metareaZoneLabel(code: string): string {
  return isMetareaZoneCode(code) ? METAREA_VI_ZONE_LABELS[code] : code;
}
