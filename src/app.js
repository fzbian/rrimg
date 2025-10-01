const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const cors = require('cors');

const app = express();

const UPLOADS_DIR = path.join(__dirname, '../public/uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const allowedMimeTypes = ['image/png', 'image/jpeg'];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueName = crypto.randomBytes(16).toString('hex');
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${uniqueName}${extension}`);
  }
});

const fileFilter = (_req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error('INVALID_FILE_TYPE');
    error.code = 'INVALID_FILE_TYPE';
    cb(error);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

const allowedOrigins = [
  /^https?:\/\/localhost(?::\d+)?$/,
  /^https?:\/\/[\w.-]+\.chinatownlogistic\.com$/
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    const isAllowed = allowedOrigins.some((pattern) => pattern.test(origin));

    if (isAllowed) {
      return callback(null, true);
    }

    return callback(new Error('CORS_NOT_ALLOWED'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  maxAge: 86400
};

app.use(cors(corsOptions));

app.use('/public', express.static(path.join(__dirname, '../public')));

app.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se ha recibido ninguna imagen válida.' });
  }

  const publicPath = `/public/uploads/${req.file.filename}`;

  return res.status(201).json({
    filename: req.file.filename,
    url: publicPath,
    size: req.file.size,
    mimeType: req.file.mimetype
  });
});

app.use((err, _req, res, _next) => {
  if (err.message === 'CORS_NOT_ALLOWED') {
    return res.status(403).json({ error: 'Origen no permitido por CORS.' });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'La imagen supera el tamaño máximo de 5MB.' });
  }

  if (err.code === 'INVALID_FILE_TYPE') {
    return res.status(400).json({ error: 'Formato no permitido. Usa imágenes PNG o JPG/JPEG.' });
  }

  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Error al subir la imagen: ${err.message}` });
  }

  return res.status(500).json({ error: 'Error interno del servidor.' });
});

module.exports = app;
