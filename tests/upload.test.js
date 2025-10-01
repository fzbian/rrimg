const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const request = require('supertest');

const app = require('../src/app');

const createTempFile = async ({ extension, base64 }) => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'upload-test-'));
  const tempPath = path.join(tempDir, `fixture.${extension}`);
  const buffer = Buffer.from(base64, 'base64');
  await fs.writeFile(tempPath, buffer);
  return tempPath;
};

test('POST /upload sube una imagen PNG y ofrece URL pública', async (t) => {
  const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAGgwJ/lXUS+wAAAABJRU5ErkJggg==';
  const tempPath = await createTempFile({ extension: 'png', base64: pngBase64 });

  const response = await request(app)
    .post('/upload')
    .set('Origin', 'http://localhost:5173')
    .attach('image', tempPath);

  await fs.rm(path.dirname(tempPath), { recursive: true, force: true });

  assert.equal(response.status, 201);
  assert.ok(response.body.filename);
  assert.equal(response.headers['access-control-allow-origin'], 'http://localhost:5173');
  assert.match(response.body.url, /^\/public\/uploads\//);

  const storedFilePath = path.join(__dirname, '../public/uploads', response.body.filename);
  const fileStats = await fs.stat(storedFilePath);
  assert.ok(fileStats.isFile());

  const publicResponse = await request(app).get(response.body.url);
  assert.equal(publicResponse.status, 200);
  assert.equal(publicResponse.headers['content-type'], 'image/png');

  t.after(async () => {
    await fs.unlink(storedFilePath).catch(() => {});
  });
});

test('POST /upload rechaza formatos no válidos', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'upload-test-'));
  const tempPath = path.join(tempDir, 'invalid.txt');
  await fs.writeFile(tempPath, 'contenido no válido');

  const response = await request(app)
    .post('/upload')
    .attach('image', tempPath);

  await fs.rm(tempDir, { recursive: true, force: true });

  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'Formato no permitido. Usa imágenes PNG o JPG/JPEG.');
});

test('CORS rechaza peticiones desde orígenes desconocidos', async () => {
  const response = await request(app)
    .get('/public/uploads/.gitkeep')
    .set('Origin', 'http://malicioso.com');

  assert.equal(response.status, 403);
  assert.equal(response.body.error, 'Origen no permitido por CORS.');
});
