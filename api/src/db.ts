import { DatabaseSync } from 'node:sqlite';

/**
 * Inicializa una base SQLite con la tabla de productos de Feria Andina.
 * Incluye columnas internas (costo_interno, notas_privadas, cooperativa_id)
 * que NO deben exponerse al front-end.
 */
export function crearBaseDeDatos(ruta = ':memory:'): DatabaseSync {
  const db = new DatabaseSync(ruta);

  db.exec(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cooperativa_id INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      precio INTEGER NOT NULL,
      stock INTEGER NOT NULL,
      costo_interno INTEGER NOT NULL DEFAULT 0,
      notas_privadas TEXT NOT NULL DEFAULT ''
    );
  `);

  return db;
}

/**
 * Inserta datos de ejemplo cuando se levanta el servidor en desarrollo.
 */
export function poblarProductosEjemplo(db: DatabaseSync): void {
  const countRow = db.prepare('SELECT COUNT(*) AS total FROM productos').get() as {
    total: number;
  };
  if (countRow.total > 0) {
    return;
  }

  const insert = db.prepare(`
    INSERT INTO productos (cooperativa_id, nombre, precio, stock, costo_interno, notas_privadas)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const iniciales: Array<[number, string, number, number, number, string]> = [
    [1, 'Yerba mate orgánica 500g', 4500, 18, 2800, 'Lote A-2026'],
    [1, 'Miel de monte 1kg', 7200, 9, 4600, 'Productor Valle Calchaquí'],
    [1, 'Dulce de cayote artesanal 450g', 3800, 0, 2100, 'Sin stock hasta cosecha'],
    [1, 'Quinoa blanca lavada 500g', 5100, 14, 3200, 'Cosecha primavera'],
    [2, 'Aceite de oliva extra virgen 500ml', 9800, 6, 6100, 'Primera prensada en frío'],
  ];

  for (const fila of iniciales) {
    insert.run(...fila);
  }
}
