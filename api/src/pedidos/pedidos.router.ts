import { Router, type Request, type Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import type { ErrorApi } from '../productos/productos.types.js';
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

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isSafeInteger(valor) && valor >= 1;
}

function validarCrearPedidoBody(body: unknown): CrearPedidoEntrada {
  if (!esObjeto(body)) {
    throw new ErrorPedido(400, 'El cuerpo de la solicitud es obligatorio.');
  }

  const { cooperativaId, clienteNombre, clienteContacto, items } = body;

  if (!esEnteroPositivo(cooperativaId)) {
    throw new ErrorPedido(
      400,
      'El campo cooperativaId debe ser un entero positivo.',
    );
  }

  if (
    typeof clienteNombre !== 'string' ||
    clienteNombre.trim().length < 2 ||
    clienteNombre.trim().length > 120
  ) {
    throw new ErrorPedido(
      400,
      'El campo clienteNombre es obligatorio y debe tener entre 2 y 120 caracteres.',
    );
  }

  if (
    typeof clienteContacto !== 'string' ||
    clienteContacto.trim().length < 3 ||
    clienteContacto.trim().length > 150
  ) {
    throw new ErrorPedido(
      400,
      'El campo clienteContacto es obligatorio y debe tener entre 3 y 150 caracteres.',
    );
  }

  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    throw new ErrorPedido(
      400,
      'El pedido debe incluir entre 1 y 50 ítems.',
    );
  }

  const itemsValidados: ItemPedidoEntrada[] = [];
  for (const item of items) {
    if (!esObjeto(item)) {
      throw new ErrorPedido(400, 'Cada ítem del pedido debe ser un objeto válido.');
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
    itemsValidados.push({
      productoId: item.productoId,
      cantidad: item.cantidad,
    });
  }

  return {
    cooperativaId,
    clienteNombre: clienteNombre.trim(),
    clienteContacto: clienteContacto.trim(),
    items: itemsValidados,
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
      const rawId = req.params.id;
      if (typeof rawId !== 'string' || !/^[1-9]\d*$/.test(rawId)) {
        res.status(400).json({ error: 'El parámetro id debe ser un entero positivo.' });
        return;
      }

      const pedido = obtenerPedidoPorId(db, Number(rawId));
      if (!pedido) {
        res.status(404).json({ error: 'No se encontró el pedido solicitado.' });
        return;
      }

      res.status(200).json(pedido);
    },
  );

  return router;
}
