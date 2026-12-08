---
title: 6. Emitir un aviso a corto plazo
---

# 6. Emitir un aviso a corto plazo

El panel Avisos a corto plazo reúne el trabajo necesario para preparar un ACP. Desde allí se delimita
el área afectada, se revisan los departamentos y las zonas marítimas incluidos y se solicita la
generación del aviso y de sus imágenes.

![Los pasos para emitir un aviso](../imgs/diagrams/aviso-pasos-usuario.svg){ .diagram loading=lazy }

!!! note "El sistema no difunde el aviso"
    Lo deja generado y registrado, con sus imágenes, en estado pendiente. El circuito del SMN lo
    completa con el formulario y lo difunde. Generar el aviso acá no equivale a publicarlo.

![El panel Avisos a corto plazo, con un borrador](../imgs/manual/06-panel-avisos.png){ .doc-figure loading=lazy }

## 1. Dibujar el área

En la pestaña Generar:

- Dibujar (1) entra en modo de trazado. Cada clic agrega un vértice. El polígono se cierra con un
   clic sobre el primer punto, o con doble clic en el último. Cancelar sale del modo.
- Nivel de detalle (2), de 1 a 5, controla con cuánta fidelidad se recorta el contorno del país.
   Más detalle tarda más en calcularse.
- Borrar todos elimina todos los borradores, previa confirmación.

<video preload="none" loop muted playsinline title="Dibujar el polígono del aviso"
       width="100%" poster="../../videos/06-dibujar-poster.webp"
       style="max-height: 500px">
  <source src="../../videos/06-dibujar.webm" type="video/webm" />
  Tu navegador no soporta este video.
</video>

Cada borrador aparece como una tarjeta (3), Borrador #N. Muestra sus vértices, su área en km² y la hora
de la última modificación. Un clic en el título centra el mapa en el polígono. Los botones de la
tarjeta, y el menú del botón derecho sobre el polígono, ofrecen lo mismo:

| Acción | Qué hace |
| --- | --- |
| Editar geometría | Mueve los vértices. Aparece una barra flotante con Guardar y Cancelar. |
| Ocultar / Mostrar | Saca el polígono del mapa sin borrarlo. |
| Recortar | Ajusta el área a su alcance: el territorio argentino, el mar de la Metarea VI o los dos. Tiene su Deshacer recorte. |
| Mostrar departamentos | Sólo en el menú: lista los departamentos ya calculados. |
| Generar aviso | Lo mismo que el botón de la tarjeta. |
| Eliminar | Borra el borrador, previa confirmación. |

Mientras un polígono está en edición, Dibujar queda deshabilitado.

### El alcance

Cuando el servicio de avisos tiene habilitada la Metarea VI, cada tarjeta suma una fila Alcance con
tres opciones. El alcance decide contra qué se recorta el borrador y qué lista el aviso:

| Alcance | Se recorta con | El aviso lista |
| --- | --- | --- |
| Tierra | El territorio argentino | Los departamentos |
| Mar | El mar de la Metarea VI | Las zonas marítimas |
| Tierra y mar | Los dos | Los departamentos y las zonas |

Un borrador nuevo empieza en Tierra, que es lo que hacía la aplicación antes de la Metarea VI. El
nombre del botón de recorte indica contra qué recorta. Con un recorte aplicado el alcance queda fijo:
para cambiarlo hay que deshacer el recorte primero.

<video preload="none" loop muted playsinline title="Elegir el alcance Mar y recortar el borrador"
       width="100%" poster="../../videos/06-alcance-poster.webp"
       style="max-height: 500px">
  <source src="../../videos/06-alcance.webm" type="video/webm" />
  Tu navegador no soporta este video.
</video>

Sin la Metarea VI habilitada la fila no aparece y todo borrador se trabaja como Tierra.

## 2. Verificar los departamentos y las zonas

![La lista de departamentos de un borrador, agrupada por provincia](../imgs/manual/06-departamentos.png){ .doc-figure loading=lazy }

La fila Departamentos de la tarjeta tiene un botón Buscar. Calcula qué departamentos toca
el polígono y los lista agrupados por provincia. Pasar el mouse por un departamento lo resalta en
el mapa. La lista es exactamente la que va a quedar en el aviso. Con alcance Mar la fila no
aparece, porque un aviso sólo de mar no lista departamentos.

Con alcance Mar o Tierra y mar, la fila Zonas Metarea VI tiene su propio botón Buscar. Lista las
zonas que cubre el polígono, con el nombre del mapa del SHN (por ejemplo A (MAR DEL PLATA) o
CENTRO OESTE) y en el orden del boletín. Un clic en una zona centra el mapa en la parte que cubre.
Una zona cuenta cuando el polígono cubre parte de su mar; si sólo toca su borde, no. Si el polígono
no cubre ninguna, la fila dice Ninguna. Igual que con los departamentos, es la lista que va a
quedar en el aviso.

![Un borrador de tierra y mar con su alcance (1) y la lista de zonas (2)](../imgs/manual/06-zonas.png){ .doc-figure loading=lazy }

Las dos listas se borran cuando cambia la forma del polígono, también al recortarlo o deshacer el
recorte, y hay que volver a buscarlas.

## 3. Generar

![El diálogo de fenómeno al generar un aviso](../imgs/manual/06-generar-dialogo.png){ .doc-figure loading=lazy }

Generar aviso (4) abre un diálogo que pide el código de fenómeno. La lista la entrega el servicio de
avisos; si no responde, la aplicación usa una lista propia de 27 códigos. Al confirmar, el trabajo
se encola y la aplicación responde de inmediato. A partir de ahí consulta el estado cada dos
segundos, hasta que el aviso está listo.

<video preload="none" loop muted playsinline title="Generar el aviso y verlo en Pendientes"
       width="100%" poster="../../videos/06-generar-poster.webp"
       style="max-height: 500px">
  <source src="../../videos/06-generar.webm" type="video/webm" />
  Tu navegador no soporta este video.
</video>

!!! warning "El botón puede aparecer deshabilitado"
    Hay un máximo de vértices por polígono. El trazado no se bloquea, pero con un polígono más
    complejo el botón queda gris y su ayuda dice cuál es el máximo. Se resuelve simplificando el
    trazado o bajando el nivel de detalle.

Cuando la generación falla, la aplicación lo avisa con un mensaje en la esquina de la pantalla.
Los casos son cuatro:

- El área es demasiado grande.
- El servicio tardó de más.
- La aplicación dejó de esperar, a los tres minutos.
- Un error genérico.

Cuando la aplicación deja de esperar, el mensaje manda a revisar Pendientes en unos minutos. En los otros tres casos el aviso no se creó y hay que reintentar.

!!! note "Recargar la página no duplica el aviso"
    Si recargás mientras se genera, la aplicación retoma el seguimiento del trabajo en curso. No
    emite uno nuevo.

## 4. Seguir los avisos emitidos

![La pestaña Emitidos, con las secciones Pendientes y Activos](../imgs/manual/06-emitidos.png){ .doc-figure loading=lazy }

La pestaña Emitidos tiene dos secciones. Las dos se renuevan solas cada diez segundos, y cada
una tiene su casilla para mostrarla en el mapa, su contador, su botón de recarga y su pliegue.

- Pendientes: avisos generados a los que todavía no se les completó el formulario del SMN. La
  tarjeta muestra el fenómeno, los departamentos y los botones de las dos imágenes.
- Activos: avisos ya emitidos y vigentes, con fenómeno, hora de emisión, hora de cese y tiempo
  restante.

Los avisos que cubren mar suman, debajo de los departamentos, la fila Zonas Metarea VI con sus
zonas. Un aviso sólo de mar muestra Sin departamentos y sus zonas. Los avisos de tierra se ven como
siempre.

Cada aviso tiene un ojo para ocultarlo del mapa, y esa elección se recuerda. Con el botón
derecho sobre un aviso en el mapa aparece un menú con su número, su estado y las mismas acciones.

### Los colores en el mapa

| Estado | Cómo se ve |
| --- | --- |
| Borrador propio | Naranja |
| Pendiente | Gris, con trazo discontinuo |
| Activo, con más de 30 minutos por delante | Verde |
| Activo, con 30 minutos o menos | Amarillo |
| Activo, con 10 minutos o menos | Rojo |

Los pendientes son grises porque todavía no tienen vigencia. El color de los activos sólo
codifica el tiempo restante.

## Las imágenes

Cada aviso genera dos imágenes animadas con la plantilla oficial del SMN: la del área, con
acercamiento a la zona afectada, y la general, de todo el país. Se abren desde la tarjeta del aviso
pendiente con Ver imagen del área y Ver imagen general. El diálogo permite abrirlas en una
pestaña nueva.
