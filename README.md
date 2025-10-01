# API de subida de imágenes

API minimalista construida con Node.js y Express para subir imágenes al servidor y exponerlas de forma pública mediante URLs directas.

## Requisitos previos

- Node.js 18 o superior
- npm 9 o superior

## Instalación

```bash
npm install
```

## Scripts disponibles

- `npm start`: inicia el servidor en modo producción.
- `npm run dev`: arranca el servidor con recarga automática (nodemon).
- `npm test`: ejecuta la batería de pruebas automatizadas.

## Uso

1. Arranca el servidor:

   ```bash
   npm run dev
   ```

2. Realiza una petición `POST /upload` adjuntando el archivo en el campo `image`.

   ```bash
   curl -X POST http://localhost:3000/upload \
     -F "image=@/ruta/a/tu/imagen.png"
   ```

3. El servidor responderá con un JSON indicando el nombre almacenado y la URL pública:

   ```json
   {
     "filename": "0f3a2f8c6e4f4d39baf12a8bcf5f2e91.png",
     "url": "/public/uploads/0f3a2f8c6e4f4d39baf12a8bcf5f2e91.png",
     "size": 8452,
     "mimeType": "image/png"
   }
   ```

4. Accede a la imagen directamente con el navegador o cualquier cliente HTTP utilizando la URL indicada:

   ```
   http://localhost:3000/public/uploads/0f3a2f8c6e4f4d39baf12a8bcf5f2e91.png
   ```

## Configuración

- **`PORT`**: puerto de escucha del servidor (por defecto `3000`).
- Tamaño máximo permitido: 5 MB.
- Tipos admitidos: `image/png`, `image/jpeg`.

Las imágenes se guardan en `public/uploads/`. El directorio se crea automáticamente en el arranque si no existe.

## Pruebas

```bash
npm test
```

Se incluye una prueba de integración que valida tanto la subida de una imagen como el acceso posterior mediante la ruta pública.

## Despliegue con Docker/Coolify

Esta app está dockerizada con un `Dockerfile` minimalista (Node 20 Alpine). Para probar localmente:

```bash
docker build -t rrimg:latest .
docker run --rm -p 8004:8004 \
   -e PORT=8004 \
   -v $(pwd)/public/uploads:/app/public/uploads \
   rrimg:latest
```

Notas clave para Coolify:

- Tipo de servicio: Aplicación Dockerfile.
- Puerto de exposición interno: `8004` (la app lee `PORT`, por defecto 8004).
- Variables de entorno: opcionalmente `PORT` si deseas un valor distinto.
- Volúmenes persistentes: monta un volumen en `/app/public/uploads` para que las imágenes persistan entre despliegues.
   - En Coolify, crea un volumen (o storage) y asígnalo a la ruta del contenedor `/app/public/uploads`.
- Healthcheck: opcional. Puedes usar `GET /public/uploads/.gitkeep` o `GET /` si agregas un endpoint de salud.

Con ese setup, al desplegar, tu API quedará accesible y las subidas sobrevivirán a redeploys.
