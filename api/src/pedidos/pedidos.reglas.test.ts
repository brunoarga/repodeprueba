import { describe, expect, it } from 'vitest';
import {
  calcularResumenPedido,
  esTransicionEstadoValida,
  validarStockDisponible,
} from './pedidos.reglas.js';
import { ErrorPedido, type ProductoParaPedido } from './pedidos.types.js';

describe('Reglas de negocio · Stock de pedidos (casos borde)', () => {
  it('permite comprar exactamente el stock disponible (límite superior exacto)', () => {
    const restante = validarStockDisponible('Miel de monte 1kg', 5, 5);
    expect(restante).toBe(999);
  });

  it('rechaza con 409 cuando la cantidad supera el stock disponible por 1 unidad', () => {
    expect(() => validarStockDisponible('Miel de monte 1kg', 5, 6)).toThrow(
      ErrorPedido,
    );
    try {
      validarStockDisponible('Miel de monte 1kg', 5, 6);
    } catch (err) {
      expect(err).toBeInstanceOf(ErrorPedido);
      expect((err as ErrorPedido).statusCode).toBe(409);
    }
  });

  it('rechaza con 409 cuando el producto tiene stock 0', () => {
    try {
      validarStockDisponible('Dulce de cayote 450g', 0, 1);
      expect.unreachable('Debió lanzar ErrorPedido 409');
    } catch (err) {
      expect(err).toBeInstanceOf(ErrorPedido);
      expect((err as ErrorPedido).statusCode).toBe(409);
    }
  });

  it('rechaza con 400 cuando la cantidad es 0, negativa o decimal', () => {
    for (const cantidadInvalida of [0, -3, 1.5, Number.NaN]) {
      try {
        validarStockDisponible('Yerba mate 500g', 10, cantidadInvalida);
        expect.unreachable(`Debió rechazar cantidad ${cantidadInvalida}`);
      } catch (err) {
        expect(err).toBeInstanceOf(ErrorPedido);
        expect((err as ErrorPedido).statusCode).toBe(400);
      }
    }
  });

  it('rechaza con 400 cuando el mismo productoId aparece duplicado en los ítems', () => {
    const productos = new Map<number, ProductoParaPedido>([
      [
        1,
        {
          id: 1,
          cooperativaId: 1,
          nombre: 'Yerba mate 500g',
          precio: 4500,
          stock: 10,
        },
      ],
    ]);

    try {
      calcularResumenPedido(
        [
          { productoId: 1, cantidad: 2 },
          { productoId: 1, cantidad: 3 },
        ],
        productos,
      );
      expect.unreachable('Debió rechazar productos duplicados');
    } catch (err) {
      expect(err).toBeInstanceOf(ErrorPedido);
      expect((err as ErrorPedido).statusCode).toBe(400);
    }
  });

  it('calcula correctamente subtotales y total en ARS con múltiples ítems', () => {
    const productos = new Map<number, ProductoParaPedido>([
      [1, { id: 1, cooperativaId: 1, nombre: 'Yerba 500g', precio: 4500, stock: 10 }],
      [2, { id: 2, cooperativaId: 1, nombre: 'Miel 1kg', precio: 7200, stock: 3 }],
    ]);

    const resumen = calcularResumenPedido(
      [
        { productoId: 1, cantidad: 2 },
        { productoId: 2, cantidad: 3 },
      ],
      productos,
    );

    expect(resumen.total).toBe(30600);
    expect(resumen.items).toEqual([
      {
        productoId: 1,
        nombreProducto: 'Yerba 500g',
        cantidad: 2,
        precioUnitario: 4500,
        subtotal: 9000,
      },
      {
        productoId: 2,
        nombreProducto: 'Miel 1kg',
        cantidad: 3,
        precioUnitario: 7200,
        subtotal: 21600,
      },
    ]);
  });

  it('valida transiciones de estado del pedido (recibido -> preparado -> entregado)', () => {
    expect(esTransicionEstadoValida('recibido', 'preparado')).toBe(true);
    expect(esTransicionEstadoValida('preparado', 'entregado')).toBe(true);
    expect(esTransicionEstadoValida('recibido', 'entregado')).toBe(false);
    expect(esTransicionEstadoValida('entregado', 'preparado')).toBe(false);
  });
});
