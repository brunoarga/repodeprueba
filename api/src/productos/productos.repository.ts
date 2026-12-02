import type { DatabaseSync } from 'node:sqlite';
import type { ProductoPublico } from './productos.types.js';

export const PRODUCTOS_POR_PAGINA = 20;

interface FilaProducto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

/**
 * Obtiene una página de productos de una cooperativa usando únicamente
 * consultas parametrizadas y seleccionando solo las columnas que usa el front.
 */
export function listarProductosPorCooperativa(
  db: DatabaseSync,
  cooperativaId: number,
  pagina: number,
): ProductoPublico[] {
  const offset = (pagina - 1) * PRODUCTOS_POR_PAGINA;

  const stmt = db.prepare(`
    SELECT id, nombre, precio, stock
    FROM productos
    WHERE cooperativa_id = ?
    ORDER BY id ASC
    LIMIT ? OFFSET ?
  `);

  const filas = stmt.all(
    cooperativaId,
    PRODUCTOS_POR_PAGINA,
    offset,
  ) as unknown as FilaProducto[];

  return filas.map((fila) => ({
    id: fila.id,
    nombre: fila.nombre,
    precio: fila.precio,
    stock: fila.stock,
  }));
}
