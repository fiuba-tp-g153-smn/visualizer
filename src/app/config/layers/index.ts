/**
 * Layer Configuration - Centralized Exports
 *
 * This file re-exports all layer-related configuration for cleaner imports.
 */

// Layer definitions and groups
export { LAYER_DEFINITIONS, ACTIVE_LAYER_GROUP_DEFINITIONS } from './layer-definitions';

// Layer setup (defaults and filtering)
export { DEFAULT_ACTIVE_LAYERS } from './layers-setup.config';

// Default layer control values
export { DEFAULT_LAYER_CONTROLS } from './layer-controls.config';

// IGN WMS configuration
export {
  IGN_WMS_BASE_CONFIG,
  IGN_WMS_WORKSPACE_URLS,
  IGN_WMS_BACKED_UP_LAYER_IDS,
  IGN_WMS_RELAY_TIMEOUT_MS,
  IGN_WMS_BACKUP_MAX_NATIVE_ZOOM,
} from './ign-wms/config';

// Radar configuration
export { RADAR_SUBGROUPS } from './radar/config';

// GOES satellite configuration
export { ABI_SUBGROUP } from './goes/abi/config';
export { GLM_SUBGROUP } from './goes/glm/config';

// ECMWF configuration
export { ECMWF_SUBGROUP } from './ecmwf/config';

// Weather station configuration
export { WEATHER_STATIONS_SUBGROUP } from './weather-stations/config';
export { WEATHER_STATION_RENDER_CONFIG } from './weather-stations/render.config';

// WRF configuration
export { WRF_SUBGROUP } from './wrf/config';

// GFS configuration
export { GFS_SUBGROUP } from './gfs/config';

// Metarea VI configuration
export { METAREA_VI_SUBGROUP, METAREA_VI_DATA_URL } from './metarea-vi/config';
export { METAREA_VI_ZONE_LABELS, type MetareaZoneCode, metareaZoneLabel } from './metarea-vi/zones';

// Synchronized playback groups
export { SYNC_GROUPS, syncGroupForCategory } from './sync-groups.config';
export type { SyncGroupDefinition } from './sync-groups.config';
