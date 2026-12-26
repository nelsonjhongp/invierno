# Mei Mei

[Modelo integrado](../assets/models/personajes/MeiMei.glb) · Cuerpo A, mirada 2, acabado 4 y escala 0,64.

![Captura real de Mei Mei en la butaca](media/Mei.jpg)

## Qué conservar

Mei Mei es una cachorra de leopardo de las nieves. Se reconoce por la postura sobre los cuartos traseros, la cola ancha anillada que rodea su lado derecho, la palma izquierda levantada hacia el jugador y los ojos grandes y oscuros. El gesto debe seguir leyéndose desde la sala.

## Qué falló y cómo se corrigió

| Señal visible | Intervención | Dónde comprobarla |
|---|---|---|
| Se leía como un oso de peluche. Se distinguían las piezas redondas. | Cambiamos la postura, las proporciones del hocico y el apoyo de las piernas. En Blender medimos ancho y profundidad a varias alturas, unimos los volúmenes por vóxeles y suavizamos la superficie antes de reducir la malla. | D arriba y A abajo y primera arcilla. Tapar el color y revisar el contorno. |
| Los dedos terminaban en punta al ajustar la pose sobre el asiento. | Colocamos los dedos antes de fusionar las piezas. Bajamos la cola y revisamos el hueco entre brazo y pecho. | Primer asiento y corrección. Revisar el perfil además del frente. |
| La proyección repetía rasgos en las sienes y arrastraba marcas de la pata hacia el cuello. Las vistas discrepaban sobre la cola. | Enmascaramos las partes ocultas antes de mezclar frente, costado y espalda. Elegimos la posición frontal como guía y generamos los anillos siguiendo la cola. | Primera proyección y ocho ángulos. Aún hay zonas estiradas en el lomo y la pata. |
| Los ojos esféricos sobresalían y captaban un reflejo ámbar grande. | La mirada 2 proyecta el ojo de la referencia en las UV de la cara. Conserva su forma y brillo sin una esfera exterior. El reflejo pintado queda fijo al girar. | Miradas y prueba en la sala. La 2 de esta serie pasó a ser el control 1 del estudio siguiente. |
| Nariz, boca y almohadillas parecían piezas superpuestas. | Primero pintamos los detalles. Después recuperamos volumen local desplazando vértices del hocico y la palma. La línea de la boca sigue pintada. Los dedos y bigotes mantienen geometría. | Detalle y arcilla. El relieve debe sobrevivir al quitar el color. |
| Costaba separar el brazo del pecho y leer el hueco bajo el mentón. | Añadimos oclusión ambiental local (AO) al cuerpo y la cola. El efecto es sutil en la cara. El apoyo sobre la butaca utiliza sombras aparte. | AO aislada y giros. Buscar bordes negros o sombras duplicadas. |

También encontramos un fallo de exportación en las primeras pruebas. Los sufijos automáticos de Blender podían dejar al segundo ojo o la segunda oreja con otro material. Identificar las piezas por su función y comprobar ambos lados en el GLB cargado en Three.js.


### Plantilla para cerrar cada ronda

| Campo | Qué dejar escrito |
|---|---|
| Objeto y estado | Versión, archivo de control, editable, responsable de la elección y alcance del visto bueno. |
| Problema | Qué se ve, desde dónde y con qué luz. Adjuntar la captura anterior. |
| Prueba | Hipótesis, única variable modificada, parámetros y elementos bloqueados. |
| Evidencia | Mismo plano antes y después, giro, arcilla, material final y apoyo en la escena. Distinguir conceptos de capturas. |
| Coste | Mallas, triángulos, mapas, atributos y mediciones disponibles. Anotar lo que no se midió. |
| Decisión | Qué se conserva, qué se descarta, limitaciones y condición para reabrir el ensayo. |
| Integración | Separar pruebas del visor, copia jugable y juego principal. Registrar comandos, resultado y pendientes. |
