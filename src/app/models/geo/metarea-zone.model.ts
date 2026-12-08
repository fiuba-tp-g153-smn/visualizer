import type { Geometry } from 'geojson';

/** A METAREA VI zone a draft covers (`POST /intersect/metarea`). */
export interface MetareaZone {
  /** Stored with the alert, e.g. `CENTRO_OESTE`. */
  readonly code: string;
  /** Shown to users, e.g. `CENTRO OESTE` or `A (MAR DEL PLATA)`. */
  readonly label: string;
  /** The part of the zone's sea the draft covers. */
  readonly intersection: Geometry;
}
