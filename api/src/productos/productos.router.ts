import { Router, type Request, type Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { parsearEnteroPositivo } from '../validacion.js';
import {
  listarProductosPorCooperativa,
  PRODUCTOS_POR_PAGINA,
} from './productos.repository.js';
import type { ErrorApi, RespuestaProductos } from './productos.types.js';

/**
 * Crea el router de productos.
 * GET / (montado en /api/productos y /productos)
 * - cooperativaId (obligatorio, entero positivo)
 * - pagina (opcional, por defecto 1, entero positivo)
 */
export function crearProductosRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get(
    '/',
    (
      req: Request,
      res: Response<RespuestaProductos | ErrorApi>,
    ): void => {
      const { cooperativaId: rawCooperativaId, pagina: rawPagina } = req.query;

      if (rawCooperativaId === undefined) {
        res.status(400).json({
          error: 'El parámetro cooperativaId es obligatorio.',
        });
        return;
      }

      const cooperativaId = parsearEnteroPositivo(rawCooperativaId);
      if (cooperativaId === null) {
        res.status(400).json({
          error: 'El parámetro cooperativaId debe ser un entero positivo.',
        });
        return;
      }

      let pagina = 1;
      if (rawPagina !== undefined) {
        const paginaParseada = parsearEnteroPositivo(rawPagina);
        if (paginaParseada === null) {
          res.status(400).json({
            error: 'El parámetro pagina debe ser un entero positivo.',
          });
          return;
        }
        pagina = paginaParseada;
      }

      const productos = listarProductosPorCooperativa(db, cooperativaId, pagina);

      res.status(200).json({
        productos,
        pagina,
        porPagina: PRODUCTOS_POR_PAGINA,
      });
    },
  );

  return router;
}
