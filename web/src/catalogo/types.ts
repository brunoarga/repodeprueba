export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export type EstadoCatalogo = 'inicial' | 'cargando' | 'listo' | 'error';

export interface RespuestaProductosApi {
  productos: Producto[];
  pagina: number;
  porPagina: number;
}

export interface ErrorApi {
  error: string;
}
