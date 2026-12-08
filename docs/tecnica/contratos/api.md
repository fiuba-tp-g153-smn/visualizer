---
title: 12.1 API HTTP
---

# 12.1 API HTTP

`data-service`, `alerts-service` y la API de métricas exponen HTTP. El navegador es el único cliente
que cruza los límites entre estos componentes. Las tablas siguientes reproducen las rutas vigentes,
sus parámetros, las respuestas de error y los controles de acceso aplicados.

![Quién llama a cada API, y con qué credencial](../../imgs/diagrams/api-llamadores.svg){ .diagram loading=lazy }

!!! warning "Tres rutas de resumen con el mismo nombre en tres hosts"
    `data-service` y `alerts-service` exponen `/metrics/summary`, y `tiles-processor` expone
    `/api/summary` en el puerto `6020`. Son tres APIs distintas con esquemas distintos. Antes de
    depurar, confirmar contra qué host se habla.

Todas las rutas responden `422` ante una violación de validación. Abajo sólo figuran los errores
propios de cada ruta. Los tres servicios responden CORS con origen `*`, sin credenciales.

## data-service

Base: `DATA_SERVICE_BASE_URL`, puerto `6006` en el ejemplo. Todo es anónimo salvo las estaciones.

### Generales

| Método | Ruta | Respuesta |
|---|---|---|
| `GET` | `/` | `{"status":"ok","service":"data-service"}` |
| `GET` | `/health` | `{"status":"running"}`. No comprueba Redis ni el almacén. |

### Disponibilidad de productos

`GET /products/availability` devuelve `available` —rutas de productos con datos— y `domains`
—dominios que aportaron al menos una ruta—. Admite `If-None-Match` y responde `304` si no cambió.
Consulta las mismas estrategias Redis/S3 que los listados individuales y comparte un snapshot
memoizado entre clientes. Para los productos cubiertos, ausencia de `available` significa que el
listado no ofrece datos; no requiere una petición adicional por producto. `domains` es diagnóstico,
no un catálogo de dominios configurados ni una prueba de salud del origen. Si falla la llamada
agregada, el cliente puede recurrir a los listados individuales.

### Satélite

El router de satélite se queda con la ruta comodín `/products/{product_id}`. El único producto es
`goes19`, con los instrumentos `abi` y `glm`.

| Método | Ruta | Parámetros | Errores |
|---|---|---|---|
| `GET` | `/products/{product_id}` | No corresponde | `404` |
| `GET` | `/products/{product_id}/{instrument_id}` | No corresponde | `404` |
| `GET` | `/products/{product_id}/{instrument_id}/{channel_id}` | `If-None-Match` | `304`, `404` |
| `GET` | `/products/{p}/{i}/{c}/{tileset_id}/{z}/{x}/{y}.webp` | `If-None-Match` | `304`, `400` zoom fuera de rango, `404` tesela inexistente |
| `GET` | `/products/{p}/{i}/{c}/{tileset_id}/point` | `lat`, `lon` | `404` |

### Radar

| Método | Ruta | Parámetros | Errores |
|---|---|---|---|
| `GET` | `/products/radar-{red}` | No corresponde | No corresponde |
| `GET` | `/products/radar-{red}/{radar_id}` | No corresponde | No corresponde |
| `GET` | `/products/radar-{red}/{radar_id}/{variable_id}` | No corresponde | No corresponde |
| `GET` | `/products/radar-{red}/{radar_id}/{variable_id}/{elevation_id}` | No corresponde | No corresponde |
| `GET` | `/products/radar-{red}/{r}/{v}/{e}/{tileset_id}/{z}/{x}/{y}.webp` | `If-None-Match` | `304`; una tesela ausente devuelve `200` transparente |
| `GET` | `/products/radar-{red}/{r}/{v}/{e}/{tileset_id}/point` | `lat`, `lon` | `404` |

`{red}` es `sinarame` o `inta`. Las dos flotas exponen el mismo contrato sobre el mismo
layout; cambia el subárbol de S3 que sirven y el espacio de claves que usan en Redis.

### ECMWF

| Método | Ruta | Parámetros | Errores |
|---|---|---|---|
| `GET` | `/products/ecmwf-ifs/total-precipitation` | `If-None-Match` | `304` |
| `GET` | `/products/ecmwf-ifs/total-precipitation/{forecast_ts}` | `If-None-Match` | `304`, `404` |
| `GET` | `/products/ecmwf-ifs/total-precipitation/{forecast_ts}/{period_ts}/{z}/{x}/{y}.webp` | `If-None-Match` | `304`, `400` zoom fuera de 3-7, `404` |
| `GET` | `/products/ecmwf-ifs/total-precipitation/{forecast_ts}/{period_ts}/point` | `lat`, `lon` | `404` |
| `GET` | `/products/ecmwf-ifs/mean-sea-level-pressure` | `If-None-Match` | `304` |
| `GET` | `/products/ecmwf-ifs/mean-sea-level-pressure/{forecast_ts}` | `If-None-Match` | `304`, `404` |
| `GET` | `/products/ecmwf-ifs/mean-sea-level-pressure/{forecast_ts}/{timestamp_ts}.json` | `If-None-Match` | `304`, `404` |
| `GET` | `/products/ecmwf-ifs/mean-sea-level-pressure/{forecast_ts}/{timestamp_ts}/point` | `lat`, `lon` | `404` |

La presión a nivel del mar no tiene teselas: son isobaras en GeoJSON.

### WRF

| Método | Ruta | Parámetros | Errores |
|---|---|---|---|
| `GET` | `/products/wrf-arg4k/{product_id}` | `If-None-Match` | `304` |
| `GET` | `/products/wrf-arg4k/{product_id}/{init_tag}` | `If-None-Match` | `304`, `404` |
| `GET` | `/products/wrf-arg4k/{product_id}/{init_tag}/{fxxx}/point` | `lat`, `lon` | `404` |
| `GET` | `/products/wrf-arg4k/{product_id}/{init_tag}/{fxxx}/secondary/{variable}/point` | `lat`, `lon` | `404` |
| `GET` | `/products/wrf-arg4k/{product_id}/{init_tag}/{fxxx}/{layer}.json` | `If-None-Match` | `304`, `404` |
| `GET` | `/products/wrf-arg4k/{product_id}/{init_tag}/{fxxx}/barbs/{z}/{x}/{y}.json` | `If-None-Match` | `304`, `400` si `z` no está en 2, 4, 6, 8, 10, 12; ausencia devuelve `200` con colección vacía |
| `GET` | `/products/wrf-arg4k/{product_id}/{init_tag}/{fxxx}/{z}/{x}/{y}.webp` | `If-None-Match` | `304`, `400` zoom fuera de 4-9; ausencia devuelve `200` transparente |

### GFS

Mismas formas que WRF, con `{cycle}` en lugar de `{init_tag}`. Zoom de teselas de 3 a 7; barbas en
`z` 2, 4, 6 y 8.

| Método | Ruta | Errores |
|---|---|---|
| `GET` | `/products/gfs/{product_id}` | `304`, `404` |
| `GET` | `/products/gfs/{product_id}/{cycle}` | `304`, `404` |
| `GET` | `/products/gfs/{product_id}/{cycle}/{fxxx}/point` | `404` |
| `GET` | `/products/gfs/{product_id}/{cycle}/{fxxx}/secondary/{variable}/point` | `404` |
| `GET` | `/products/gfs/{product_id}/{cycle}/{fxxx}/{layer}.json` | `304`, `404` |
| `GET` | `/products/gfs/{product_id}/{cycle}/{fxxx}/barbs/{z}/{x}/{y}.json` | `304`, `400` |
| `GET` | `/products/gfs/{product_id}/{cycle}/{fxxx}/{z}/{x}/{y}.webp` | `304`, `400` |

!!! note "Las faltas llevan su propio ETag"
    Las teselas y barbas de radar, WRF, GFS y mapas base emiten un ETag distinto para la falta,
    con vida corta. Si acierto y falta compartieran ETag, un cliente que cacheó un hueco lo
    revalidaría contra sí mismo y recibiría `304` para siempre.

### Mapas base

| Método | Ruta | Errores |
|---|---|---|
| `GET` | `/basemap/providers` | No corresponde |
| `GET` | `/basemap/{provider_id}/{z}/{x}/{y}.png` | `304`, `404` proveedor desconocido, `503` sin configurar; ausencia devuelve `200` transparente |

Esta ruta anónima escribe: cada tesela traída del proveedor se guarda en Redis y en el bucket
`basemap-tiles`. Ver [19.1 Superficie expuesta](../seguridad/superficie.md).

### Estaciones meteorológicas

Las cinco de lectura exigen la cabecera `X-API-Key`.

| Método | Ruta | Parámetros | Errores |
|---|---|---|---|
| `GET` | `/weather-stations/latest` | No corresponde | `401`, `503` |
| `GET` | `/weather-stations/tilesets` | No corresponde | `401`, `503` |
| `GET` | `/weather-stations/stations` | No corresponde | `401`, `503` |
| `GET` | `/weather-stations/station/{station_id}/series` | `hours`; el valor por defecto es también el máximo | `401`, `422`, `503` |
| `GET` | `/weather-stations/{tileset_id}` | `grace_period_hours` (0-48) | `400`, `401`, `404`, `503` |

Las cuatro de administración usan `X-Admin-Password`, comparada en tiempo constante:

| Método | Ruta | Éxito | Errores |
|---|---|---|---|
| `POST` | `/weather-stations/admin/keys` | `201` con el secreto una única vez | `401`, `503`, `500` |
| `POST` | `/weather-stations/admin/keys/add-custom` | `201` | `401`, `409` secreto ya en uso, `503`, `500` |
| `GET` | `/weather-stations/admin/keys` | `200`, sin secretos | `401`, `503`, `500` |
| `DELETE` | `/weather-stations/admin/keys/{key_id}` | `204` | `401`, `404` |

### Métricas y sincronización

| Método | Ruta | Parámetros |
|---|---|---|
| `GET` | `/metrics/summary` | No corresponde |
| `GET` | `/metrics/sync/status` | No corresponde |
| `GET` | `/metrics/sync/history` | `hours` (24), `bucket` (`hour`, `day`, `10min`), `domain` |
| `GET` | `/metrics/sync/cycles` | `hours` (24), `domain`, `limit` (200, hasta 200000; `0` es sin límite), `since`, `before` |
| `GET` | `/metrics/redis/memory` | No corresponde |
| `GET` | `/metrics/redis/memory/history` | `hours` (168), `domain` |
| `GET` | `/metrics/redis/info` | `live` (falso) |
| `GET` | `/metrics/redis/info/history` | `hours` (168) |
| `GET` | `/metrics/basemap/providers` | No corresponde |
| `GET` | `/sync/status` | No corresponde |

!!! note "`/sync/status` es la que informa la sincronización"
    `/metrics/summary` y `/metrics/sync/status` leen una clave de Redis que nadie escribe y
    devuelven los valores por defecto de su modelo. El estado real por dominio está en
    `/sync/status`. Ver [18. Observabilidad](../operacion/observabilidad.md).

## alerts-service

Base: `ALERTS_SERVICE_BASE_URL`, puerto `6007` en el ejemplo. Ninguna ruta pide credenciales.

| Método | Ruta | Parámetros y cuerpo | Éxito | Errores |
|---|---|---|---|---|
| `GET` | `/` | No corresponde | `200` | No corresponde |
| `GET` | `/health` | No corresponde | `200` | No corresponde |
| `POST` | `/intersect/country` | `detail_level` 1-5 (5); cuerpo GeoJSON | `200` FeatureCollection | `400` geometría inválida, `500` capa ausente |
| `POST` | `/intersect/departments` | Cuerpo GeoJSON | `200` `{departments: [...]}` | `400`, `500` |
| `POST` | `/intersect/coverage` | `scope` (`land`, `sea`, `land_sea`; `land`), `detail_level` 1-5 (5); cuerpo GeoJSON | `200` FeatureCollection | `400`, `409` alcance de mar con la Metarea VI apagada, `503` capa de mar sin construir |
| `POST` | `/intersect/metarea` | Cuerpo GeoJSON | `200` `{version, zones: [{code, label, name, intersection}]}` | `400`, `409`, `503` |
| `GET` | `/intersect/layer-refresh-history` | `limit` (20, 1-100) | `200` | No corresponde |
| `POST` | `/alerts` | `{phenomenon_code, geojson, scope}`; `scope` opcional (`land`) | `202` con `job_id` | `400` fenómeno inválido, `413` polígono demasiado grande, `503` cola llena |
| `GET` | `/alerts/jobs/{job_id}` | No corresponde | `200` con el estado | `404` |
| `GET` | `/alerts/phenomena` | No corresponde | `200`, 28 entradas | `500` |
| `GET` | `/alerts/limits` | No corresponde | `200` `{max_vertex_count, metarea_enabled, metarea_version}` | `500` |
| `GET` | `/alerts/pending` | `since_id`, `If-None-Match` | `200` con `ETag`, o `304` | `500` |
| `GET` | `/alerts` | `since_id`, `If-None-Match` | `200` con `ETag`, o `304` | `500` |
| `GET` | `/alerts/{filename}` | No corresponde | `200` GIF | `404` |
| `GET` | `/metrics/summary` | `hours` (24) | `200` | No corresponde |
| `GET` | `/metrics/jobs` | `hours` (24), `limit` (200, hasta 5000) | `200` | No corresponde |
| `GET` | `/metrics/jobs/history` | `hours` (168), `bucket` (`hour`, `day`) | `200` | No corresponde |
| `GET` | `/metrics/processor/history` | `hours` (168) | `200`; lista vacía si las métricas están apagadas | No corresponde |
| `GET` | `/metrics/layers` | `limit` (20, 1-200) | `200` | No corresponde |

`/alerts/pending` y `/alerts` suman `metarea_zones`, los códigos de las zonas de la Metarea VI del
aviso en el orden del boletín. Viene vacío para un aviso de tierra y mientras el flag
correspondiente esté apagado (`metarea.enabled` para pendientes, `metarea.read_taviso_zones` para
vigentes). La aplicación muestra el selector de alcance sólo si `/alerts/limits` devuelve
`metarea_enabled: true`, y traduce los códigos a nombres con su propio catálogo
(`config/layers/metarea-vi/zones.ts`). Ver [11.3 Alerts Service](../servicios/alerts-service.md#metarea-vi).

`/alerts/{filename}` no es una ruta del router: es un montaje de archivos estáticos sobre el
directorio de salida, registrado después del router, así que las rutas ganan.

!!! warning "El cuerpo del `413` no tiene `detail`"
    Cuando el polígono excede el límite de vértices, la respuesta es literalmente
    `{"max_vertex_count": N}`. Un cliente que busque `detail` no encontrará el mensaje.

!!! note "Dos ETag con semánticas distintas"
    `/alerts/pending` calcula el suyo como `"<cantidad>-<id máximo>"` y detecta altas y bajas.
    `/alerts` usa sólo el id máximo: no se invalida cuando un aviso vence, sólo cuando aparece
    uno nuevo.

Los errores de intersección devuelven el texto de la excepción en `detail`, incluida la ruta del
archivo ausente en el caso `500`. Ver [19.1 Superficie expuesta](../seguridad/superficie.md).

## tiles-processor, API de métricas

Base: `METRICS_SERVICE_BASE_URL`, puerto `6020`. Ver [18. Observabilidad](../operacion/observabilidad.md).

| Método | Ruta | Parámetros | Autenticación |
|---|---|---|---|
| `GET` | `/` | No corresponde | No corresponde |
| `GET` | `/health` | No corresponde | No corresponde |
| `GET` | `/api/summary` | `hours` | No corresponde |
| `GET` | `/api/jobs` | `limit` (50, 0-1000), `offset`, `type`, `outcome`, `hours`, `since`, `before` | No corresponde |
| `GET` | `/api/jobs/{job_id}` | No corresponde | No corresponde |
| `GET` | `/api/timeline` | `hours` o `since` (obligatorio uno), `before` | No corresponde |
| `GET` | `/api/throughput` | `bucket` (`hour`, `day`, `10min`), `hours` | No corresponde |
| `GET` | `/api/timeseries` | `bucket`, `hours` | No corresponde |
| `GET` | `/api/live` | No corresponde | No corresponde |
| `GET` | `/api/export` | `hours` | No corresponde |
| `POST` | `/api/import` | Cuerpo con un volcado | `X-API-Key` |

!!! warning "Sin `METRICS_API_KEY` la importación responde `503`, no `401`"
    Con la variable vacía, la ruta de escritura falla cerrada. Sin clave configurada no hay
    forma de autorizar, así que la ruta se declara indisponible.

`/api/jobs?limit=0` significa "sin límite" sólo con una ventana temporal; sin ella se recorta a 1000
filas. `/api/timeline` devuelve todos los trabajos de la ventana pero sólo con los campos que dibuja
la línea de tiempo, en arreglos paralelos: los textos repetidos van una vez y los ids e inicios como
diferencias, unas 30 veces menos que las mismas filas por `/api/jobs`. Sin ventana responde `422`.
`/api/jobs/{job_id}` trae el registro completo que el detalle pide al hacer clic en una barra.
`/api/live` devuelve las profundidades de cola en `null` cuando el broker no responde.

## Documentación interactiva

Los tres servicios publican `/docs` y `/openapi.json` sin restricción. Es el catálogo completo
de rutas para cualquiera que alcance el puerto. Ver [19.3 Endurecimiento](../seguridad/endurecimiento.md).
