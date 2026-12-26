# Rincón de lectura · Ronda 1

B aprobada por el usuario e integrada como única pared del juego. La galería conserva A y C para comparación. La ronda cubre lámpara, manta, pared, perchero, leña y escarcha.

## Registro

- La pared de los sillones se veía vacía desde la mesa. El control usa la cámara en (1.4, 1.7, -3.85), giro 1.56 y cabeceo -0.16. Los respaldos se ven a unos 4.9 m. Las tres pruebas mantienen cámara y luz. Antes oculta las piezas añadidas y apaga la fuente nueva en esa misma escena.
- A deja la madera vista. B usa dos estampas de 70 × 54 cm y C una de 151 × 64 cm. Marcos sobre la cara interior del muro. B conserva un espacio central y acompaña el ritmo de los dos respaldos.
- El pie descansa en y=0.1065, con sombra estática. Se probaron escalas 0.88, 1 y 1.12 y ocho vistas de la pantalla. Se conserva 1. Se suavizaron los remates de los pliegues al encontrar picos junto al aro. La luna de la panorámica se corrigió por la proporción del marco.
- El tejido sigue el perfil del brazo mediante una superficie paramétrica. Pliegues y flecos son geometría estática, sin simulación de tela. El abrigo también usa secciones modeladas. La escarcha se dibuja en una máscara de transparencia por cristal. La cesta utiliza la interacción de leña existente.
- Editables en src/objetos/rincon.js y src/objetos/invierno.js. Mallas nativas de Three.js sin exportación GLB. La opción B añade 26 mallas y 27 842 triángulos contando planos de apoyo y cristales. No se midieron FPS. Las cifras por grupo y los límites, incluidas sombras, quedan en dist/rincon/medidas.json.
- npm test recompila y comprueba el paseo. node tests/interacciones.cjs verifica las acciones. node experiments/rincon/revisar.cjs genera un visor privado, la galería y las capturas en dist/rincon. Arcilla sustituye únicamente los materiales nuevos opacos. Las vistas son capturas reales de Chrome con posiciones de inspección.

