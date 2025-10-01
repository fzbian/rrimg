const app = require('./app');

const PORT = process.env.PORT ? Number(process.env.PORT) : 8004;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
