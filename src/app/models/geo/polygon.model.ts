import { Department } from './department.model';
import { MetareaZone } from './metarea-zone.model';
import { LatLng } from './coordinate.model';
import { CoverageScope, PolygonStatus } from '../../constants';

/**
 * Representa un polígono en el mapa
 */
export interface Polygon {
  /**
   * Identificador único del polígono
   */
  id: string;

  /**
   * Nombre descriptivo del polígono
   */
  name: string;

  /**
   * Número de borrador asignado al crear el polígono
   */
  draftNumber: number;

  /**
   * Coordenadas del polígono [lat, lng][]
   */
  coordinates: Array<LatLng>;

  /**
   * Indica si el polígono está visible en el mapa
   */
  visible: boolean;

  /**
   * Fecha de creación
   */
  createdAt: Date;

  /**
   * Fecha de última modificación
   */
  updatedAt: Date;

  /**
   * Departamentos que intersectan con el polígono
   */
  departments?: Department[];

  /**
   * Indica si los departamentos están visibles
   */
  departmentsVisible?: boolean;

  /**
   * Zonas de la METAREA VI que cubre el polígono, en el orden del boletín.
   * Ausente mientras no se buscaron; vacío si no cubre ninguna.
   */
  metareaZones?: MetareaZone[];

  /**
   * Coordenadas originales antes de recortar (para deshacer)
   */
  originalCoordinates?: Array<LatLng>;

  /**
   * Superficie contra la que se recorta y se emite el aviso. Ausente en los
   * borradores anteriores a la METAREA VI: equivale a `land`.
   */
  scope?: CoverageScope;

  /**
   * Estado transitorio del polígono (p. ej. generación de aviso en curso).
   * Ausente para un borrador normal y editable.
   */
  status?: PolygonStatus;

  /**
   * Id del background job de generación de aviso en curso (presente junto a
   * `status: 'submitting'`). Persiste en localStorage para poder reanudar el
   * polling si la página se recarga.
   */
  jobId?: string;
}

/**
 * DTO para crear un nuevo polígono
 */
export interface CreatePolygonDto {
  name: string;
  coordinates: Array<LatLng>;
}

/**
 * DTO para actualizar un polígono existente
 */
export interface UpdatePolygonDto {
  name?: string;
  coordinates?: Array<LatLng>;
  visible?: boolean;
  departments?: Department[];
  departmentsVisible?: boolean;
  metareaZones?: MetareaZone[];
  originalCoordinates?: Array<LatLng>;
  scope?: CoverageScope;
  status?: PolygonStatus;
  jobId?: string;
}
