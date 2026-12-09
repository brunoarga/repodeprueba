import express, { type Express } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { crearPedidosRouter } from './pedidos/pedidos.router.js';
import { crearProductosRouter } from './productos/productos.router.js';

export function crearApp(db: DatabaseSync): Express {
  const app = express();
  app.use(express.json());

  const productosRouter = crearProductosRouter(db);
  app.use('/api/productos', productosRouter);
  app.use('/productos', productosRouter);

  const pedidosRouter = crearPedidosRouter(db);
  app.use('/api/pedidos', pedidosRouter);
  app.use('/pedidos', pedidosRouter);

  return app;
}
