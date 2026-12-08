---
title: 11.3 Alerts Service
---

# 11.3 Alerts Service

`alerts-service` recibe el polígono dibujado por el pronosticador, calcula su intersección con los
límites administrativos y genera las dos imágenes del aviso. También registra el resultado en la
base utilizada por el circuito operativo del SMN. Esta escritura y la ausencia actual de
autenticación hacen que su exposición requiera una revisión particular. La aplicación contiene una
API, un planificador y un conjunto acotado de workers.

![Generación de un aviso: la API responde en seguida, el trabajo pesado va a una cola acotada](../../imgs/diagrams/alerts-service-generacion.svg){ .diagram loading=lazy }

!!! note "El servicio no emite el aviso"
    Escribe la fila del aviso en la tabla `taviso_temporal`, marcada como no procesada. Un proceso
    del organismo la promueve al registro definitivo y difunde el aviso. El alcance de este
    servicio termina en esa tabla.

## Unidades desplegables

| Contenedor | Imagen | Papel |
|---|---|---|
| `alerts-mysql` | `mysql:8.4.13` | La base local de avisos. En desarrollo hace también de base del SMN. |
| `alerts-service-container` | Propia | API, planificador semanal, pool de generación y muestreador de métricas, todo en un proceso. |

El contenedor de MySQL arranca con un script propio que crea un usuario de sólo lectura con
límites de conexiones. Está pensado para consultas externas y para leer la tabla definitiva.

## Puertos y conexiones

| Puerto del host | Contenedor | Quién lo necesita |
|---|---|---|
| `${APP_HOST_PORT}` (6007) → `8080` | `alerts-service-container` | El navegador, directamente |
| `3306` | `alerts-mysql` | Nadie del sistema. Se publica igual. |

| Destino | Protocolo | Variables | Para qué |
|---|---|---|---|
| MySQL de avisos | MySQL | `MYSQL_*` | Escribe `taviso_temporal`; lee `departamentos` y `provincia` |
| MySQL de referencia | MySQL | `MYSQL_TAVISO_*` | Sólo lee la tabla `taviso`. Es una segunda conexión. |
| Almacén de objetos | S3 | `S3_ENDPOINT`, `S3_BUCKET_NAME` | Respaldo de las capas simplificadas |
| IGN | WFS sobre HTTPS | `COUNTRY_GEOJSON_URL` y dos más | Contorno del país, departamentos y provincias |

Las dos conexiones a MySQL apuntan por defecto al mismo contenedor local. En un despliegue real,
la segunda apunta a la base del SMN. Nada en el código distingue una cosa de la otra: lo decide
`MYSQL_TAVISO_HOST` para la conexión de lectura y `MYSQL_HOST` para escritura. Ver [19.2 Datos y secretos](../seguridad/datos-y-secretos.md).

!!! note "El bucket no tiene nombre en el repositorio"
    `S3_BUCKET_NAME` viene vacío en el archivo de ejemplo. El nombre `intersection-data` es el que
    crea el script de arranque del almacén. Configurar ese nombre si se habilita el respaldo con
    esa instancia S3. Con la variable vacía, el respaldo queda desactivado y el servicio sigue
    funcionando; esta copia de capas no respalda MySQL ni los GIF.

## Qué guarda

| Volumen | Contenido | Copia única |
|---|---|---|
| `mysql_data` | La base de avisos, con `taviso_temporal` | Sí |
| `alerts_service_data` | Las capas del IGN simplificadas por nivel y el mar de la Metarea VI por nivel; `history.db`, `jobs.sqlite`, `metrics.sqlite` | Sí para las tres bases; las capas se regeneran desde el IGN |
| `alerts_output` | Los GIF generados, servidos como estáticos bajo `/alerts/` | Sí. Nunca se borran y no hay tope. |

Las tipografías, los logos y el recuadro de referencia van dentro de la imagen. No se montan
desde el host. `settings.json` también se copia a la imagen, en `/config/settings.json`:
modificarlo requiere rebuild en producción; en desarrollo se monta desde el host.

## Cuando algo falla

| Dependencia caída | Efecto |
|---|---|
| MySQL de avisos | El arranque espera a que esté sano. En marcha, las rutas que lo tocan responden `500`; la intersección sigue. |
| IGN | Degradado, no fatal. El arranque registra el error y sigue con las capas que tenga en disco. |
| Almacén de objetos | Arranca degradado con capas locales; reintenta sincronizar en segundo plano con espera de 30 s que se duplica hasta 600 s. |
| Base de referencia del SMN | Se abre al primer uso. Ver el recuadro de abajo. |

!!! warning "Sin verificar: la base de referencia caída"
    La conexión a la tabla `taviso` no tiene `depends_on`, comprobación de salud ni reintento
    visible. No pudo determinarse leyendo el código cómo responde el servicio si esa base no
    contesta en marcha. Lo levanta `src/container.py`, que la construye a demanda.

## Arranque

Hace bastante antes de contestar, y por eso su comprobación de salud declara ocho minutos de
gracia:

1. El punto de entrada corre `alembic upgrade head`. Sin `MANAGE_DB_SCHEMAS`, es una operación
   vacía. Si falla, el contenedor no arranca.
2. Limpia temporales huérfanos.
3. Reconcilia las capas en disco con el bucket. Si faltan capas y falla S3/IGN, registra el
   fallo y continúa con el estado local disponible.
4. Descarga del IGN y simplifica los niveles que falten, en un subproceso. Después genera, también
   en un subproceso, el mar de la Metarea VI de cada nivel que no esté al día.
5. Construye los índices de departamentos y provincias y dos cachés de dibujo.
6. Migra sus bases SQLite y atiende HTTP. Si la preparación quedó incompleta, un reintentador
   de fondo recupera capas y reconstruye cachés hasta completar la sincronización.

El estado HTTP puede estar disponible antes que todas las capas. Comprobar intersección y generación
de un aviso de ensayo; `/health` no comprueba esas funciones. El cron semanal se mantiene separado
del reintento de recuperación.

## Salud

`GET /health` responde `{"status":"running"}` sin comprobar nada más. El contenedor lo consulta
cada 30 s, con 3 reintentos y 8 minutos de gracia para el primer arranque.

!!! warning "El tiempo de gracia al apagar es más corto que el drenado"
    La plantilla da un minuto para apagar. El servicio intenta drenar su cola durante 160 s.
    Un apagado con trabajos en curso puede cortar una generación a medias. Cerrar el ingreso y
    drenar antes de actualizar; aumentar la gracia no protege frente a caídas. La cola vive en
    memoria y SQLite conserva el historial terminal, no solicitudes pendientes recuperables.

## Cómo se agranda

| Parámetro | Valor | Dónde |
|---|---|---|
| Workers de generación | 2 | `alerts.job.workers` en `settings.json` |
| Tamaño de la cola | 16 | `alerts.job.queue_maxsize` |
| Tiempo límite de un trabajo | 150 s | `alerts.job.timeout_seconds` |
| Renders simultáneos | 2 | En el código, no configurable |
| Tiempo límite del render | 120 s | En el código, no configurable |

Cuando la cola está llena, la creación responde `503` en el acto, con el texto
`Alert generation queue is full, try again later`. No se crea ningún trabajo. Esos números
definen cuántos avisos simultáneos tolera el sistema en un evento severo.

![Estados de un trabajo de generación](../../imgs/diagrams/alerts-service-estados.svg){ .diagram loading=lazy }

Los dos tiempos límite se enciman: el render vence primero, así que un render lento se reporta
como `generation_failed` y no como `timeout`.

!!! warning "El control de admisión no cubre la intersección"
    Las rutas de intersección, incluidas las de la Metarea VI, corren en el mismo hilo que atiende
    las peticiones y sin límite de tamaño. Un polígono grande bloquea el servicio entero. Es el punto de saturación más
    fácil de alcanzar. Ver [19.3 Endurecimiento](../seguridad/endurecimiento.md).

## Niveles de detalle

Las capas del IGN se simplifican de antemano, por nivel, y se versionan por fecha y tolerancia.
La API acepta `detail_level` de 1 a 5. Existe un nivel 7 interno para la caché de arranque.

| Nivel | Tolerancia | Uso |
|---|---|---|
| 1 | 0.2 | API, el más grueso |
| 5 | 0.01 | API, valor por defecto |
| 7 | 0.005 | Interno |

Los departamentos tienen una única tolerancia, `0.005`. Cambiar una tolerancia en `settings.json`
dispara una purga completa y una nueva descarga del IGN. Cada capa vive en memoria mientras se use,
con 30 minutos de expiración por inactividad; un barrido cada 60 s la limpia.

## Metarea VI

El servicio puede recortar un aviso contra el mar de la Metarea VI y registrar qué zonas marítimas
cubre. Es el dueño de esa geometría: los polígonos de las 14 zonas y la tierra de los países
vecinos van dentro de la imagen (`resources/metarea_vi/`), y la copia de las líneas que dibuja la
aplicación sale del mismo script. Todo depende de dos flags de `settings.json`, apagados por
defecto y con su variable de entorno:

| Flag | Variable | Qué habilita |
|---|---|---|
| `metarea.enabled` | `METAREA_ENABLED` | Los alcances de mar, `/intersect/metarea` y la columna `Zonas_metarea` de `taviso_temporal`, en escritura y en `/alerts/pending` |
| `metarea.read_taviso_zones` | `METAREA_READ_TAVISO_ZONES` | Leer `Zonas_metarea` de `taviso` en `/alerts` |

Van separados porque la tabla del SMN puede recibir la columna después que la propia: leerla
antes de que exista rompe los avisos vigentes. Con los flags apagados el servicio escribe igual
que antes y sus respuestas sólo suman campos vacíos, pero igual construye el mar de cada nivel: la zona menos la tierra
argentina de ese nivel y la de los vecinos, en `data/`, con respaldo en S3. Mientras no exista,
las rutas de mar responden `503`.

Un aviso de alcance Tierra lista departamentos; uno de Mar, sólo zonas; uno de Tierra y mar,
las dos cosas. Las zonas se calculan en el nivel 7 y se guardan por código, separadas por coma y
en el orden del boletín. La columna la crea la revisión `010` sólo donde corre Alembic; en
producción la agregan los dueños de la base antes de prender el flag.

## Catálogo de fenómenos

El catálogo está en el código: 28 entradas con códigos dispersos entre 1 y 92. El código 50 no
tiene texto y se rechaza como fenómeno inválido, así que 27 son utilizables. La aplicación filtra
las entradas sin texto antes de mostrarlas.

## Tareas programadas

Una tarea de cron del planificador: el refresco de capas, con el cron `0 3 * * 0`, los domingos a las
03:00 UTC. Al terminar reconstruye el mar de la Metarea VI con las capas nuevas; si no puede, el
refresco se registra como fallido. Aparte corren dos bucles: el muestreador de métricas cada 60 s y el supervisor de
workers cada 30 s. Ante capas degradadas, un reintentador temporal usa
`layer.sync_retry.initial_seconds` y `max_seconds` (30 y 600 s).

## Bases de datos

| Base | Motor | Contenido | Esquema |
|---|---|---|---|
| La de `MYSQL_DATABASE` | MySQL | `taviso_temporal` (propia), `taviso` (del SMN), `departamentos`, `provincia` | Alembic, sólo con `MANAGE_DB_SCHEMAS` |
| `jobs.sqlite` | SQLite | `alert_jobs`, historial durable de trabajos | Alembic |
| `metrics.sqlite` | SQLite | `processor_samples` y `alert_jobs` | Alembic |
| `history.db` | SQLite | `job_runs`, una fila por refresco semanal | Ninguno: la crea el adaptador, sin poda |

!!! danger "`MANAGE_DB_SCHEMAS` no va en producción"
    Con la variable activada, el arranque ejecuta el árbol completo de migraciones contra
    `MYSQL_HOST`. Una revisión trunca `departamentos` y `provincia` con las comprobaciones de
    clave foránea apagadas, y otra renombra `taviso` a `taviso_temporal`. El archivo de ejemplo
    la trae activada. Ver [19.3 Endurecimiento](../seguridad/endurecimiento.md).

Los usuarios de la MySQL local se crean con `CREATE USER IF NOT EXISTS`. Cambiar las claves del
`.env` no cambia las de cuentas existentes; coordinar su rotación con `ALTER USER` y los consumidores,
sin borrar el volumen.

## Comandos

| Comando | Qué hace |
|---|---|
| `make up` / `make prod` | Compose de desarrollo / producción |
| `make down` / `make clean` | Baja los stacks / borra volúmenes |
| `make test` | Pruebas dentro de Docker |
