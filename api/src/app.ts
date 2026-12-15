import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { crearPedidosRouter } from './pedidos/pedidos.router.js';
import { crearProductosRouter } from './productos/productos.router.js';
import type { ErrorApi } from './productos/productos.types.js';

function esJsonMalformado(err: unknown): boolean {
  if (!(err instanceof SyntaxError)) {
    return false;
  }
  const candidato = err as SyntaxError & { status?: unknown; type?: unknown };
  return candidato.status === 400 || candidato.type === 'entity.parse.failed';
}

export function crearApp(db: DatabaseSync): Express {
  const app = express();
  app.use(express.json());

  const productosRouter = crearProductosRouter(db);
  app.use('/api/productos', productosRouter);
  app.use('/productos', productosRouter);

  const pedidosRouter = crearPedidosRouter(db);
  app.use('/api/pedidos', pedidosRouter);
  app.use('/pedidos', pedidosRouter);

  app.use(
    (
      err: unknown,
      _req: Request,
      res: Response<ErrorApi>,
      _next: NextFunction,
    ): void => {
      if (esJsonMalformado(err)) {
        res.status(400).json({
          error: 'El cuerpo de la solicitud no es un JSON válido.',
        });
        return;
      }
      res.status(500).json({ error: 'Error interno del servidor.' });
    },
  );

  return app;
}
