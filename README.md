# Invierno

Un paseo en primera persona por un bosque nevado. Sigue el sendero hasta la luz de la cabaña, deja que se cierre la puerta y escucha cómo cambia el sonido. Dentro hay un álbum, dos compañeros y una carta de Navidad.

**[Jugar en el navegador](https://nelsonjhongp.github.io/invierno/)** · [Descargar para Windows x64](https://github.com/nelsonjhongp/invierno/releases/download/v1.1.0-rc.5/Invierno.exe) · [Portable ZIP](https://github.com/nelsonjhongp/invierno/releases/download/v1.1.0-rc.5/Invierno-1.1.0-rc.5-navidad-portable.zip) · [HTML sin conexión](https://github.com/nelsonjhongp/invierno/releases/download/v1.1.0-rc.5/Invierno.html)

Para jugar, usa un ordenador con teclado, ratón y WebGL 2. El HTML pesa 104 MB y puede tardar en abrir la primera vez. Pulsa **Comenzar**, avanza con **WASD** e interactúa con **E**.

![Sendero hacia la cabaña, captura real en Chrome](docs/media/sendero.jpg)

[Ediciones y versiones](docs/EDICIONES.md) · [Cómo se hizo](docs/CREACION.md) · [Arquitectura](docs/ARCHITECTURE.md) · [Personalización](docs/ASSETS.md) · [Estado](docs/ESTADO.md)

[Descargas en GitHub Releases](https://github.com/nelsonjhongp/invierno/releases) · [Guía de publicación](docs/PUBLICACION.md) · [Autoría y avisos](AVISOS.md)

## De dónde salió la idea

Invierno nació como un regalo de Navidad. La idea era que, antes de leer una carta, pudieras caminar hasta la casa donde te estaba esperando. Por eso primero ves una ventana entre los abetos, luego oyes el disco al otro lado de la puerta y, una vez dentro, puedes quedarte el tiempo que quieras.

El proyecto fue creciendo a partir de pequeños gestos. Un personaje levanta la pata para saludar. El otro se mueve al lado del tocadiscos. Puedes apagar la lámpara, sentarte a mirar la nieve o abrir el álbum para descubrir qué pasó la primera Nochebuena.

## Jugar sin instalar el proyecto

Si tienes el ZIP portable, extráelo y abre **Invierno.html** en Chrome o **Invierno.exe** en Windows x64. El HTML funciona sin red y sin servidor. El EXE usa .NET Framework 4.8 y WebView2 Runtime y guarda ajustes en el equipo. La web, el EXE y el HTML incluyen los mismos 10 vinilos, 16 canciones, tres cuadros y sonidos de Mei Mei y Meowl.

## La experiencia recomendada

**Navidad con música** es la versión para la que se pensó el paseo. La canción se oye a través de la puerta y cambia al entrar. En la sala puedes elegir vinilos, darles la vuelta y descubrir cómo saludan Mei Mei y Meowl.

Este repositorio documenta un proyecto personal. Incluye el código, el entorno y el álbum navideño. Para recompilar con canciones, portadas y grabaciones de los personajes se necesita una [biblioteca local](docs/EDICIONES.md). Con la biblioteca preparada, ejecuta `npm ci` y `npm run dev:local` para jugar en [localhost:5174](http://127.0.0.1:5174). Para llevarte el juego a otro equipo usa `npm run build:local` y abre el HTML generado en la carpeta de datos.

## Probar el juego sin biblioteca

Con Node.js 24 y Chrome instalados, ejecuta desde la raíz

```sh
npm ci
npm run build
```

Abre `dist/Invierno.html` en Chrome. El juego incluye los modelos, las imágenes y el sonido en un solo archivo. La instalación inicial de dependencias puede necesitar conexión. Para trabajar con recarga automática usa `npm run dev` y abre [el servidor local](http://127.0.0.1:5173).

En Windows x64, `npm run windows` crea `dist/Invierno.exe`. El equipo necesita .NET Framework 4.8 y WebView2 Runtime. La primera compilación descarga el SDK de WebView2 y verifica su integridad.

| El porche | La sala |
| --- | --- |
| ![Fachada iluminada](docs/media/Fachada.jpg) | ![Mei Mei y Meowl junto al fuego](docs/media/Juntos.jpg) |

Todas las imágenes de esta página son capturas del juego en Chrome.

## Dos ediciones, un solo proyecto

La compilación básica desde las fuentes incluye el ambiente. Para jugar con toda la música, abre la web o descarga la edición de Navidad. Si tienes una biblioteca local preparada, puedes jugar el mismo paseo con los vinilos y los sonidos de los personajes sin cambiar el álbum navideño. Las imágenes de los marcos se pueden activar aparte. La edición personal añade sus propios recuerdos, carta y láminas.

| Para jugar | Desarrollo | Compilar para Windows |
| --- | --- | --- |
| Navidad | `npm run dev` | `npm run windows` |
| Navidad con audio local | `npm run dev:local` | `npm run windows:local` |
| Personal | `npm run dev:personal` | `npm run windows:personal` |

Las variantes locales requieren una [carpeta externa de datos](docs/EDICIONES.md). Sus compilaciones incluyen los recursos personales que seleccionaste. Consérvalas en privado.

## Controles

| Acción | Teclas |
| --- | --- |
| Comenzar o recuperar el ratón | Clic |
| Caminar, mirar y acelerar | WASD, ratón y Mayús |
| Saltar la introducción | Espacio |
| Interactuar o terminar un saludo | E |
| Acariciar a los personajes en reposo | R |
| Pasar las hojas del álbum | A y D, clic o arrastre |
| Volver de una vista | Q o Esc |
| Pausar y abrir ajustes | P y después A |

## Del boceto al personaje

![Meowl con material de arcilla, visto desde cuatro ángulos](docs/media/meowl-arcilla.jpg)
![La misma prueba con el color y la textura de Meowl](docs/media/meowl-color.jpg)

Estas son capturas del visor de desarrollo en Chrome. En la primera prueba se ve si las alas dejan espacio para las patas. En la segunda se comprueba cómo se unen las plumas de la espalda y el pelaje de la cara. En [Cómo se hizo Invierno](docs/CREACION.md) se pueden comparar también las cuatro versiones del hocico y las almohadillas de Mei Mei.

## Cómo se construyó

La escena combina geometría creada con JavaScript y Three.js con dos personajes trabajados en Blender y exportados a GLB. La luz cambia de una niebla fría en el exterior a los tonos cálidos del hogar. Los shaders de Penumbra conservan la resolución del lienzo y agrupan los tonos oscuros. Web Audio sitúa el tocadiscos en la sala y filtra el sonido al cerrar la puerta.

El álbum usa HTML y CSS sobre la escena 3D. Su tapa comparte el estampado con el objeto de la mesa. Cinco fotografías de la cabaña y sus habitantes cuentan una pequeña historia de Nochebuena. La carta dentro del regalo guarda el desenlace. Puedes [cambiar los textos y los sonidos](docs/ASSETS.md).

![Álbum abierto sobre la mesa](docs/media/libro.jpg)

## Desarrollo

| Comando | Qué comprueba o genera |
| --- | --- |
| `npm run build:web` | Prepara la demo para GitHub Pages o Vercel en `dist/web/` |
| `npm test` | Compila y recorre el sendero y la casa en Chrome |
| `npm run portable` | ZIP de demostración con el HTML y el EXE para Windows |
| `npm run portable:local` | ZIP privado con biblioteca y cuadros configurados |
| `npm run test:all` | Añade interacciones, pausa, colisiones y visor de modelos |
| `npm run test:visual` | Captura la casa y el clima en `dist/qa/` |
| `npm run album:shots` | Genera cinco fotografías en Chrome para revisar el álbum |
| `npm run gallery` | Genera los comparadores del porche y el rincón de lectura |
| `npm run assets:audit` | Informa de recursos ausentes, pruebas y duplicados |
| `npm run benchmark` | Mide la vista inicial según el [protocolo](docs/PERFORMANCE.md) |
| `npm run check:privacy` | Valida la selección de archivos para exportar |
| `npm run export:source` | Crea una carpeta nueva de fuentes sin historial dentro de `dist/` |

Consulta los [avisos de autoría](AVISOS.md) y la [guía de privacidad](docs/PRIVACIDAD.md) antes de compartir una copia personalizada.
