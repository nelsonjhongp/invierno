# Invierno

[![La cabaña entre los abetos, captura del juego](docs/media/Fachada.jpg)](https://nelsonjhongp.github.io/invierno/)

**[Jugar en el navegador](https://nelsonjhongp.github.io/invierno/)** · [Windows x64](https://github.com/nelsonjhongp/invierno/releases/download/v1.1.0/Invierno.exe) · [Portable ZIP](https://github.com/nelsonjhongp/invierno/releases/download/v1.1.0/Invierno-1.1.0-navidad-portable.zip) · [HTML sin conexión](https://github.com/nelsonjhongp/invierno/releases/download/v1.1.0/Invierno.html)

Sigue el sendero hasta la cabaña. Antes de abrir la puerta ya se oye el tocadiscos. Dentro te esperan Mei Mei, Meowl y una carta de Navidad.

[Galería interactiva](https://nelsonjhongp.github.io/invierno/galeria/) · [Manual / English guide](docs/MANUAL.txt) · [Notas de versión](CHANGELOG.md)

## Elige cómo jugar

La edición de Navidad es gratuita. Selecciona **English** en la portada para cambiar el idioma.

*Choose English on the title screen to play in English. Your choice is saved on this device.*

Las cuatro opciones incluyen los 10 vinilos, las 16 canciones y los mismos sonidos y cuadros.

| Opción | Cómo empezar |
| --- | --- |
| Navegador | Usa un ordenador con teclado, ratón y WebGL 2. La carga inicial pesa unos 20 MB antes de la compresión de red. Las pistas adicionales se descargan durante la partida. |
| Windows | Abre el EXE en Windows x64 con .NET Framework 4.8 y WebView2 Runtime. |
| HTML | Guarda el archivo completo (104 MB) y ábrelo en Chrome sin conexión. |
| Portable | Extrae el ZIP y elige el EXE o el HTML. Incluye instrucciones y avisos de terceros. |

[Versiones y descargas](https://github.com/nelsonjhongp/invierno/releases) · [Uso y créditos](AVISOS.md) · [Cómo se hizo](docs/CREACION.md)

## Una noche en la cabaña

| El camino | Junto al fuego |
| --- | --- |
| ![Sendero nevado](docs/media/sendero.jpg) | ![Mei Mei y Meowl](docs/media/Juntos.jpg) |

Elige un disco, dale la vuelta y escucha cómo cambia la música al salir al porche. Puedes avivar el fuego, saludar a los personajes o sentarte a mirar la nieve. Las cinco fotos del álbum cuentan la historia de la primera Nochebuena en la cabaña.

![Álbum abierto sobre la mesa](docs/media/libro.jpg)

*Capturas reales del juego en Chrome.*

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
| Continuar | P o el botón Continuar |
| Seleccionar vinilo y pista | A/D y ↑/↓ |
| Girar la funda, confirmar o cancelar la carga | R, E o Esc |

## De dónde salió la idea

Invierno nació como un regalo de Navidad. La idea era que, antes de leer una carta, pudieras caminar hasta la casa donde te estaba esperando. Por eso primero ves una ventana entre los abetos, luego oyes el disco al otro lado de la puerta y, una vez dentro, puedes quedarte el tiempo que quieras.

El proyecto fue creciendo a partir de pequeños gestos. Un personaje levanta la pata para saludar. El otro se mueve al lado del tocadiscos. Puedes apagar la lámpara, sentarte a mirar la nieve o abrir el álbum para descubrir qué pasó la primera Nochebuena.

## Cómo se hizo

La escena combina geometría creada con JavaScript y Three.js con dos personajes trabajados en Blender y exportados a GLB. La luz cambia de una niebla fría en el exterior a los tonos cálidos del hogar. Los shaders de Penumbra conservan la resolución del lienzo y agrupan los tonos oscuros. Web Audio sitúa el tocadiscos en la sala y filtra el sonido al cerrar la puerta.

El álbum combina HTML y CSS con un objeto 3D sobre la mesa. El mismo estampado aparece en ambas tapas.

<details>
<summary>Del boceto al personaje · Ver pruebas del visor 3D</summary>

![Meowl con material de arcilla, visto desde cuatro ángulos](docs/media/meowl-arcilla.jpg)
![La misma prueba con el color y la textura de Meowl](docs/media/meowl-color.jpg)

Estas son capturas del visor de desarrollo en Chrome. En la primera prueba se ve si las alas dejan espacio para las patas. En la segunda se comprueba cómo se unen las plumas de la espalda y el pelaje de la cara. En [Cómo se hizo Invierno](docs/CREACION.md) se pueden comparar también las cuatro versiones del hocico y las almohadillas de Mei Mei.

</details>

## Guía del repositorio

| Carpeta | Qué encontrarás |
| --- | --- |
| [src](src) | Escena, interacción, interfaz y sonido. Consulta la [arquitectura](docs/ARCHITECTURE.md). |
| [content](content) y [assets](assets) | Textos, imágenes, modelos y sonidos de la edición base. [Personalización](docs/ASSETS.md). |
| [tools](tools) y [windows](windows) | Compilación web, empaquetado y aplicación de escritorio. |
| [tests](tests) | Pruebas del recorrido, las interacciones y los modelos. |
| [docs](docs) | [Ediciones](docs/EDICIONES.md), [estado](docs/ESTADO.md), [privacidad](docs/PRIVACIDAD.md) y [publicación](docs/PUBLICACION.md). |

## Probar el juego sin biblioteca

Con Node.js 24 y Chrome instalados, ejecuta desde la raíz

```sh
npm ci
npm run build
```

Abre `dist/Invierno.html` en Chrome. El juego incluye los modelos, las imágenes y el sonido en un solo archivo. La instalación inicial de dependencias puede necesitar conexión. Para trabajar con recarga automática usa `npm run dev` y abre [el servidor local](http://127.0.0.1:5173).

En Windows x64, `npm run windows` crea `dist/Invierno.exe`. El equipo necesita .NET Framework 4.8 y WebView2 Runtime. La primera compilación descarga el SDK de WebView2 y verifica su integridad.

La compilación base incluye sonido ambiental. La colección de Navidad se prepara desde una biblioteca separada. Para jugar con música usa la web o las descargas de arriba.

<details>
<summary>Comandos de desarrollo y variantes locales</summary>

| Para jugar | Desarrollo | Compilar para Windows |
| --- | --- | --- |
| Navidad | `npm run dev` | `npm run windows` |
| Navidad con audio local | `npm run dev:local` | `npm run windows:local` |
| Personal | `npm run dev:personal` | `npm run windows:personal` |

Las variantes locales requieren una [carpeta externa de datos](docs/EDICIONES.md). Sus compilaciones incluyen los recursos personales que seleccionaste. Consérvalas en privado.

| Comando | Qué comprueba o genera |
| --- | --- |
| `npm run build:web` | Prepara la demo para GitHub Pages o Vercel en `dist/web/` |
| `npm run test:pages` | Tras `npm run navidad`, verifica la carga progresiva, los discos, los reintentos y el HTML sin conexión |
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

</details>

## Uso y créditos

Puedes jugar gratis y compartir el enlace. La [licencia MIT](LICENSE) se aplica únicamente al código original. La música, el arte, la narrativa y los componentes de terceros tienen condiciones independientes. Consulta [Uso y créditos](AVISOS.md).
