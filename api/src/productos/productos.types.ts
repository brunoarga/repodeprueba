/**
 * Representación pública de un producto consumida por el catálogo del front-end.
 */
export interface ProductoPublico {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface RespuestaProductos {
  productos: ProductoPublico[];
  pagina: number;
  porPagina: number;
}

export interface ErrorApi {
  error: string;
}
