import { LatLng } from './coordinate.model';

/**
 * Active alert read from the alert-service GET /alerts endpoint.
 */

/**
 * Raw active alert as returned by the backend (snake_case).
 */
export interface ActiveAlertResponse {
  /** Database ID of the alert */
  alert_id: number;
  /** Phenomenon description */
  phenomenon: string;
  /** Affected area as HTML grouped by province */
  area: string;
  /** Polygon vertices serialized as "[lat,lon],[lat,lon],..." */
  polygon: string;
  /** Start datetime (ISO-8601) */
  start_datetime: string;
  /** End datetime (ISO-8601) */
  end_datetime: string;
  /**
   * METAREA VI zone codes in the bulletin's order; empty when none or while
   * alerts-service does not read them. Absent from an older backend.
   */
  metarea_zones?: string[];
}

/**
 * Affected department parsed from the backend `area` HTML.
 */
export interface ActiveAlertDepartment {
  /** Department name */
  name: string;
  /** Province the department belongs to */
  province: string;
}

/**
 * METAREA VI zone an emitted alert covers: its stored code and its label.
 */
export interface AlertMetareaZone {
  /** Code stored with the alert, e.g. `CENTRO_OESTE` */
  readonly code: string;
  /** Label shown to users, e.g. `CENTRO OESTE`; an unknown code as is */
  readonly label: string;
}

/**
 * Domain model for an active alert used by the frontend.
 */
export interface ActiveAlert {
  /** Database ID of the alert */
  alertId: number;
  /** Phenomenon description */
  phenomenon: string;
  /** Affected departments parsed from the backend `area` HTML, sorted by name */
  departments: ReadonlyArray<ActiveAlertDepartment>;
  /** METAREA VI zones in the bulletin's order; empty for a land alert */
  metareaZones: ReadonlyArray<AlertMetareaZone>;
  /** Polygon vertices as Leaflet [lat, lng] pairs */
  coordinates: ReadonlyArray<LatLng>;
  /** Start datetime */
  startDatetime: Date;
  /** End datetime */
  endDatetime: Date;
}
