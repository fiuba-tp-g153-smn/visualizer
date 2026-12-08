---
title: 8. Glosario
---

# 8. Glosario

Este glosario reúne los términos que utiliza la interfaz. Las definiciones de los productos indican
cómo aparecen en MapaSMN y no reemplazan su interpretación meteorológica.

![Cómo se relacionan los términos](../imgs/diagrams/glosario-conceptos.svg){ .diagram loading=lazy }

La capa es la unidad principal de la interfaz. El catálogo la presenta, la pestaña Activas permite
ordenarla y la sección Período controla su tiempo. La sincronización combina los períodos de varias
capas. Los avisos se dibujan sobre ellas, aunque pertenecen a otro flujo de trabajo.

![La pestaña Activas, donde se ven capa, bloque y período](../imgs/manual/03-activas.png){ .doc-figure loading=lazy }

En la captura: el bloque de referencia (1), el bloque de datos (2) y la flecha que expande una capa (3).

## De la interfaz

Capa
:   Cada cosa que se dibuja sobre el mapa. Se enciende con una casilla en Disponibles.

Grupo y subgrupo
:   Los dos niveles del catálogo. Seis grupos, 36 subgrupos, 175 capas.

Capa activa
:   Una capa encendida. Aparece en la pestaña Activas, dentro de su bloque.

Bloque
:   Los tres niveles de dibujo de las capas activas: puntuales arriba, referencia en el medio, datos
    abajo. Nunca se cruza de un bloque a otro.

Mapa base
:   La cartografía de fondo. No es una capa: se elige en Explorador ▸ Mapa base.

Opacidad
:   Cuán transparente se dibuja una capa. De 0 a 100 %, en la fila de la capa.

Escala de colores
:   La leyenda de una variable. Se muestra con el botón de la paleta, o desde Herramientas ▸
    Escalas.

Período
:   La sección de una capa activa que elige qué imagen ver y reproduce la secuencia.

Imagen, instante, paso
:   Cada cuadro de la secuencia. En observación se llama instante; en modelos, paso.

Sincronización
:   Reproducir varias capas mostrando en cada cuadro el mismo instante en todas.

Sincronizado
:   La marca que lleva una capa mientras la controla la sincronización.

Sin datos, No disponible
:   Las dos etiquetas de una capa gris. Sin datos: nada reciente. No disponible: el servicio
    no contestó.

Consulta y tolerancia
:   En estaciones: qué instante mostrar, y cuántas horas de holgura aceptar.

Dato puntual
:   La herramienta que devuelve el valor de una capa en un punto del mapa.

HOA y UTC
:   Las dos zonas horarias de la aplicación. HOA es UTC-3 durante todo el año.

Clave de acceso
:   La credencial de las estaciones del SMN. Se carga en Configuración ▸ SMN.

Borrador
:   Un polígono dibujado y todavía no generado como aviso. Se numera Borrador #N.

Nivel de detalle
:   De 1 a 5: con cuánta fidelidad se recorta el contorno del país al calcular el área.

Recorte
:   Ajustar un polígono a su alcance: el territorio argentino, el mar de la Metarea VI o los dos.
    Tiene deshacer.

Alcance
:   Tierra, Mar o Tierra y mar. Decide contra qué se recorta un borrador y si el aviso lista
    departamentos, zonas de la Metarea VI o las dos cosas. Sólo aparece con la Metarea VI
    habilitada en el servicio de avisos.

Pendiente y activo
:   Los dos estados de un aviso emitido. Pendiente: sin formulario completado. Activo:
    vigente.

ACP
:   Aviso a corto plazo: un área, un fenómeno y una vigencia, con sus dos imágenes.

## De producto a capa

ABI, GLM
:   Los dos subgrupos de Satélite: canales de imágenes y productos de descargas eléctricas.

Canal 2, 9 y 13
:   Las tres capas de ABI: reflectancia, y dos temperaturas de brillo en K.

FED, TOE, MFA
:   Las tres capas de GLM, con escala logarítmica.

ZH, KDP, VRAD, RHOHV, ZDR
:   Las variables de cada radar. ZH 450 km es el barrido de largo alcance.

Elevación
:   Cada ángulo de barrido de un radar: 0.5°, 0.9° y 1.3°, como casillas en la capa.

Corrida
:   Un pronóstico completo de un modelo, identificado por su hora de inicio. Se elige en
    Corridas.

Colmax, MUCAPE, CAPE-BRN, Granizo
:   Capas de WRF. Granizo es un índice; el tamaño está en sus contornos.

500 hPa, 250 hPa
:   Las dos capas de GFS con imagen de fondo. Presión a nivel del mar es sólo líneas.

Superposición
:   Las líneas y barbas que una capa de modelo dibuja sobre su imagen. Se apagan por corrida.

Estación convencional
:   El subgrupo de Estaciones meteorológicas. Una variable por vez, con ficha por clic derecho.

Metarea VI
:   La región marítima del Atlántico Sudoccidental en la que el SMN emite el pronóstico para la
    navegación. La capa del mismo nombre dibuja los límites de sus zonas costeras y áreas oceánicas.
    Los avisos que cubren mar listan las zonas afectadas con esos mismos nombres.
