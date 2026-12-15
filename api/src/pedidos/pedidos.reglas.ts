import {
  ErrorPedido,
  type EstadoPedido,
  type ItemPedidoEntrada,
  type ItemPedidoRespuesta,
  type ProductoParaPedido,
} from './pedidos.types.js';

export interface ResumenPedidoCalculado {
  items: ItemPedidoRespuesta[];
  total: number;
}

/**
 * Valida la regla de stock de un ítem individual.
 * Lanza 400 si la cantidad no es un entero positivo, o 409 si supera el stock disponible.
 */
export function validarStockDisponible(
  nombreProducto: string,
  stockDisponible: number,
  cantidadSolicitada: number,
): number {
  if (!Number.isSafeInteger(cantidadSolicitada) || cantidadSolicitada < 1) {
    throw new ErrorPedido(
      400,
      `La cantidad para "${nombreProducto}" debe ser un entero positivo.`,
    );
  }

  if (!Number.isSafeInteger(stockDisponible) || stockDisponible < 0) {
    throw new ErrorPedido(
      409,
      `Stock inválido para el producto "${nombreProducto}".`,
    );
  }

  if (cantidadSolicitada > stockDisponible) {
    throw new ErrorPedido(
      409,
      `Stock insuficiente para "${nombreProducto}" (disponible: ${stockDisponible}, solicitado: ${cantidadSolicitada}).`,
    );
  }

  return stockDisponible - cantidadSolicitada;
}

/**
 * Valida la lista de ítems y calcula subtotales y total usando los precios del servidor.
 */
export function calcularResumenPedido(
  itemsSolicitados: ItemPedidoEntrada[],
  productosPorId: ReadonlyMap<number, ProductoParaPedido>,
  cooperativaId?: number,
): ResumenPedidoCalculado {
  if (itemsSolicitados.length === 0) {
    throw new ErrorPedido(400, 'El pedido debe incluir al menos un ítem.');
  }

  const vistos = new Set<number>();
  const itemsCalculados: ItemPedidoRespuesta[] = [];
  let total = 0;

  for (const item of itemsSolicitados) {
    if (!Number.isSafeInteger(item.productoId) || item.productoId < 1) {
      throw new ErrorPedido(400, 'Cada ítem debe indicar un productoId entero positivo.');
    }

    if (vistos.has(item.productoId)) {
      throw new ErrorPedido(
        400,
        `El producto con id ${item.productoId} está duplicado en el pedido.`,
      );
    }
    vistos.add(item.productoId);

    const producto = productosPorId.get(item.productoId);
    if (!producto) {
      throw new ErrorPedido(404, `El producto con id ${item.productoId} no existe.`);
    }

    if (
      cooperativaId !== undefined &&
      producto.cooperativaId !== cooperativaId
    ) {
      throw new ErrorPedido(
        403,
        `El producto con id ${item.productoId} no pertenece a la cooperativa indicada.`,
      );
    }

    validarStockDisponible(producto.nombre, producto.stock, item.cantidad);

    const subtotal = producto.precio * item.cantidad;
    total += subtotal;

    itemsCalculados.push({
      productoId: producto.id,
      nombreProducto: producto.nombre,
      cantidad: item.cantidad,
      precioUnitario: producto.precio,
      subtotal,
    });
  }

  return { items: itemsCalculados, total };
}

const TRANSICIONES_PERMITIDAS: Record<EstadoPedido, readonly EstadoPedido[]> = {
  recibido: ['preparado'],
  preparado: ['entregado'],
  entregado: [],
};

export function esTransicionEstadoValida(
  actual: EstadoPedido,
  siguiente: EstadoPedido,
): boolean {
  return TRANSICIONES_PERMITIDAS[actual].includes(siguiente);
}
