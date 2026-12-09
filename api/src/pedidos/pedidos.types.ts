export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export interface ItemPedidoEntrada {
  productoId: number;
  cantidad: number;
}

export interface CrearPedidoEntrada {
  cooperativaId: number;
  clienteNombre: string;
  clienteContacto: string;
  items: ItemPedidoEntrada[];
}

export interface ProductoParaPedido {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface ItemPedidoRespuesta {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface PedidoRespuesta {
  id: number;
  cooperativaId: number;
  clienteNombre: string;
  clienteContacto: string;
  estado: EstadoPedido;
  total: number;
  creadoEn: string;
  items: ItemPedidoRespuesta[];
}

export class ErrorPedido extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'ErrorPedido';
    this.statusCode = statusCode;
  }
}
