import { Router, type Request, type Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import type { ErrorApi } from '../productos/productos.types.js';
import { parsearEnteroPositivo } from '../validacion.js';
import {
  crearPedidoTransaccional,
  obtenerPedidoPorId,
} from './pedidos.repository.js';
import {
  ErrorPedido,
  type CrearPedidoEntrada,
  type ItemPedidoEntrada,
  type PedidoRespuesta,
} from './pedidos.types.js';

const LIMITES_PEDIDO = {
  NOMBRE_MIN: 2,
  NOMBRE_MAX: 120,
  CONTACTO_MIN: 3,
  CONTACTO_MAX: 150,
  ITEMS_MIN: 1,
  ITEMS_MAX: 50,
} as const;

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isSafeInteger(valor) && valor >= 1;
}

function validarTextoEnRango(
  valor: unknown,
  campo: string,
  min: number,
  max: number,
): string {
  if (typeof valor !== 'string') {
    throw new ErrorPedido(
      400,
      `El campo ${campo} es obligatorio y debe tener entre ${min} y ${max} caracteres.`,
    );
  }
  const limpio = valor.trim();
  if (limpio.length < min || limpio.length > max) {
    throw new ErrorPedido(
      400,
      `El campo ${campo} es obligatorio y debe tener entre ${min} y ${max} caracteres.`,
    );
  }
  return limpio;
}

function validarItemsPedido(items: unknown): ItemPedidoEntrada[] {
  if (
    !Array.isArray(items) ||
    items.length < LIMITES_PEDIDO.ITEMS_MIN ||
    items.length > LIMITES_PEDIDO.ITEMS_MAX
  ) {
    throw new ErrorPedido(
      400,
      `El pedido debe incluir entre ${LIMITES_PEDIDO.ITEMS_MIN} y ${LIMITES_PEDIDO.ITEMS_MAX} ítems.`,
    );
  }

  return items.map((item) => {
    if (!esObjeto(item)) {
      throw new ErrorPedido(
        400,
        'Cada ítem del pedido debe ser un objeto válido.',
      );
    }
    if (!esEnteroPositivo(item.productoId)) {
      throw new ErrorPedido(
        400,
        'Cada ítem debe tener un productoId entero positivo.',
      );
    }
    if (!esEnteroPositivo(item.cantidad)) {
      throw new ErrorPedido(
        400,
        'La cantidad de cada ítem debe ser un entero positivo.',
      );
    }
    return {
      productoId: item.productoId,
      cantidad: item.cantidad,
    };
  });
}

function validarCrearPedidoBody(body: unknown): CrearPedidoEntrada {
  if (!esObjeto(body)) {
    throw new ErrorPedido(400, 'El cuerpo de la solicitud es obligatorio.');
  }

  if (!esEnteroPositivo(body.cooperativaId)) {
    throw new ErrorPedido(
      400,
      'El campo cooperativaId debe ser un entero positivo.',
    );
  }

  const clienteNombre = validarTextoEnRango(
    body.clienteNombre,
    'clienteNombre',
    LIMITES_PEDIDO.NOMBRE_MIN,
    LIMITES_PEDIDO.NOMBRE_MAX,
  );
  const clienteContacto = validarTextoEnRango(
    body.clienteContacto,
    'clienteContacto',
    LIMITES_PEDIDO.CONTACTO_MIN,
    LIMITES_PEDIDO.CONTACTO_MAX,
  );
  const items = validarItemsPedido(body.items);

  return {
    cooperativaId: body.cooperativaId,
    clienteNombre,
    clienteContacto,
    items,
  };
}

export function crearPedidosRouter(db: DatabaseSync): Router {
  const router = Router();

  router.post(
    '/',
    (req: Request, res: Response<PedidoRespuesta | ErrorApi>): void => {
      try {
        const entrada = validarCrearPedidoBody(req.body);
        const pedido = crearPedidoTransaccional(db, entrada);
        res.status(201).json(pedido);
      } catch (err) {
        if (err instanceof ErrorPedido) {
          res.status(err.statusCode).json({ error: err.message });
          return;
        }
        res.status(500).json({ error: 'Error interno del servidor.' });
      }
    },
  );

  router.get(
    '/:id',
    (req: Request, res: Response<PedidoRespuesta | ErrorApi>): void => {
      const pedidoId = parsearEnteroPositivo(req.params.id);
      if (pedidoId === null) {
        res
          .status(400)
          .json({ error: 'El parámetro id debe ser un entero positivo.' });
        return;
      }

      const pedido = obtenerPedidoPorId(db, pedidoId);
      if (!pedido) {
        res.status(404).json({ error: 'No se encontró el pedido solicitado.' });
        return;
      }

      res.status(200).json(pedido);
    },
  );

  return router;
}
