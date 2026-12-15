import type { DatabaseSync } from 'node:sqlite';
import { calcularResumenPedido } from './pedidos.reglas.js';
import {
  ErrorPedido,
  type CrearPedidoEntrada,
  type EstadoPedido,
  type PedidoRespuesta,
  type ProductoParaPedido,
} from './pedidos.types.js';

interface FilaProductoDb {
  id: number;
  cooperativa_id: number;
  nombre: string;
  precio: number;
  stock: number;
}

interface FilaPedidoDb {
  id: number;
  cooperativa_id: number;
  cliente_nombre: string;
  cliente_contacto: string;
  estado: EstadoPedido;
  total: number;
  creado_en: string;
}

interface FilaItemPedidoDb {
  producto_id: number;
  nombre_producto: string;
  cantidad: number;
  precio_unitario: number;
}

export function crearPedidoTransaccional(
  db: DatabaseSync,
  entrada: CrearPedidoEntrada,
): PedidoRespuesta {
  db.exec('BEGIN IMMEDIATE');
  try {
    const stmtProducto = db.prepare(`
      SELECT id, cooperativa_id, nombre, precio, stock
      FROM productos
      WHERE id = ?
    `);

    const productosPorId = new Map<number, ProductoParaPedido>();
    for (const item of entrada.items) {
      if (productosPorId.has(item.productoId)) {
        continue;
      }
      const fila = stmtProducto.get(item.productoId) as unknown as
        | FilaProductoDb
        | undefined;
      if (fila) {
        productosPorId.set(fila.id, {
          id: fila.id,
          cooperativaId: fila.cooperativa_id,
          nombre: fila.nombre,
          precio: fila.precio,
          stock: fila.stock,
        });
      }
    }

    const resumen = calcularResumenPedido(
      entrada.items,
      productosPorId,
      entrada.cooperativaId,
    );

    const stmtInsertPedido = db.prepare(`
      INSERT INTO pedidos (cooperativa_id, cliente_nombre, cliente_contacto, estado, total)
      VALUES (?, ?, ?, 'recibido', ?)
    `);
    const resultadoPedido = stmtInsertPedido.run(
      entrada.cooperativaId,
      entrada.clienteNombre,
      entrada.clienteContacto,
      resumen.total,
    );
    const pedidoId = Number(resultadoPedido.lastInsertRowid);

    const stmtInsertItem = db.prepare(`
      INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario)
      VALUES (?, ?, ?, ?)
    `);
    const stmtDescontarStock = db.prepare(`
      UPDATE productos
      SET stock = stock - ?
      WHERE id = ? AND stock >= ?
    `);

    for (const item of resumen.items) {
      const descuento = stmtDescontarStock.run(
        item.cantidad,
        item.productoId,
        item.cantidad,
      );
      if (Number(descuento.changes) !== 1) {
        throw new ErrorPedido(
          409,
          `Stock insuficiente para "${item.nombreProducto}".`,
        );
      }
      stmtInsertItem.run(
        pedidoId,
        item.productoId,
        item.cantidad,
        item.precioUnitario,
      );
    }

    const filaPedido = db
      .prepare(
        `
        SELECT id, cooperativa_id, cliente_nombre, cliente_contacto, estado, total, creado_en
        FROM pedidos
        WHERE id = ?
      `,
      )
      .get(pedidoId) as unknown as FilaPedidoDb;

    db.exec('COMMIT');

    return {
      id: filaPedido.id,
      cooperativaId: filaPedido.cooperativa_id,
      clienteNombre: filaPedido.cliente_nombre,
      clienteContacto: filaPedido.cliente_contacto,
      estado: filaPedido.estado,
      total: filaPedido.total,
      creadoEn: filaPedido.creado_en,
      items: resumen.items,
    };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function obtenerPedidoPorId(
  db: DatabaseSync,
  pedidoId: number,
): PedidoRespuesta | null {
  const filaPedido = db
    .prepare(
      `
      SELECT id, cooperativa_id, cliente_nombre, cliente_contacto, estado, total, creado_en
      FROM pedidos
      WHERE id = ?
    `,
    )
    .get(pedidoId) as unknown as FilaPedidoDb | undefined;

  if (!filaPedido) {
    return null;
  }

  const filasItems = db
    .prepare(
      `
      SELECT pi.producto_id, p.nombre AS nombre_producto, pi.cantidad, pi.precio_unitario
      FROM pedido_items pi
      INNER JOIN productos p ON p.id = pi.producto_id
      WHERE pi.pedido_id = ?
      ORDER BY pi.id ASC
    `,
    )
    .all(pedidoId) as unknown as FilaItemPedidoDb[];

  return {
    id: filaPedido.id,
    cooperativaId: filaPedido.cooperativa_id,
    clienteNombre: filaPedido.cliente_nombre,
    clienteContacto: filaPedido.cliente_contacto,
    estado: filaPedido.estado,
    total: filaPedido.total,
    creadoEn: filaPedido.creado_en,
    items: filasItems.map((item) => ({
      productoId: item.producto_id,
      nombreProducto: item.nombre_producto,
      cantidad: item.cantidad,
      precioUnitario: item.precio_unitario,
      subtotal: item.cantidad * item.precio_unitario,
    })),
  };
}
