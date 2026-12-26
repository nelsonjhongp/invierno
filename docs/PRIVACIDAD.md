# Preparar una copia para revisión

El repositorio de desarrollo conserva historial anterior. Evita publicar directamente sus ramas, etiquetas, paquetes generados o capturas de pruebas.

1. Ejecuta `npm run assets:audit`. Revisa el resultado en `dist/qa/assets.json`.
2. Ejecuta `npm run check:privacy`. [El inventario](../tools/exportacion.json) enumera los archivos que se pueden copiar y las huellas SHA-256 de los recursos binarios. Los archivos nuevos quedan fuera hasta su revisión.
3. Ejecuta `npm run export:source`. Cada ejecución crea una carpeta nueva bajo `dist/fuentes-*`. Incluye solo los archivos seleccionados. No copia la historia de Git, las dependencias instaladas, las salidas previas ni otras ediciones.
4. Prueba la carpeta resultante de forma independiente con `npm ci` y `npm run test:all`. Revisa manualmente los textos, imágenes, audio, metadatos y avisos de terceros.
5. Mantén la copia revisada en un repositorio independiente y privado mientras verificas [los permisos](../AVISOS.md). Usa el correo noreply de GitHub. Revisa cada cambio antes de publicarlo.

## Límites

La comprobación detecta rutas inesperadas, enlaces simbólicos, ciertos datos incrustados y cambios en los recursos inventariados. No interpreta el contenido de una fotografía ni garantiza que un texto esté libre de datos personales. Para actualizar una huella, revisa primero el archivo y calcula su SHA-256 con `Get-FileHash` en PowerShell. Guarda el valor en minúsculas.

El comando de exportación opera en local. No publica ni crea un repositorio remoto.
