import { crearApp } from './app.js';
import { crearBaseDeDatos, poblarProductosEjemplo } from './db.js';

const PORT = Number(process.env.PORT ?? 3001);
const db = crearBaseDeDatos();
poblarProductosEjemplo(db);

const app = crearApp(db);

app.listen(PORT, () => {
  console.log(`API Feria Andina escuchando en http://localhost:${PORT}`);
});
