import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type {
  ErrorApi,
  EstadoCatalogo,
  Producto,
  RespuestaProductosApi,
} from './types';

export interface CatalogoState {
  productos: Producto[];
  estado: EstadoCatalogo;
  error: string | null;
}

const initialState: CatalogoState = {
  productos: [],
  estado: 'inicial',
  error: null,
};

/**
 * Carga los productos de una cooperativa desde GET /api/productos.
 */
export const cargarProductos = createAsyncThunk<
  Producto[],
  number,
  { rejectValue: string }
>('catalogo/cargarProductos', async (cooperativaId, { rejectWithValue }) => {
  try {
    const params = new URLSearchParams({
      cooperativaId: String(cooperativaId),
    });
    const respuesta = await fetch(`/api/productos?${params.toString()}`);

    if (!respuesta.ok) {
      let mensaje = 'No se pudieron cargar los productos.';
      try {
        const body = (await respuesta.json()) as Partial<ErrorApi>;
        if (typeof body.error === 'string' && body.error.length > 0) {
          mensaje = body.error;
        }
      } catch {
        // Si el cuerpo no es JSON válido, se mantiene el mensaje por defecto.
      }
      return rejectWithValue(mensaje);
    }

    const datos = (await respuesta.json()) as RespuestaProductosApi;
    return datos.productos;
  } catch {
    return rejectWithValue('Error de conexión al consultar el catálogo.');
  }
});

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarProductos.pending, (state) => {
        state.estado = 'cargando';
        state.error = null;
      })
      .addCase(cargarProductos.fulfilled, (state, action) => {
        state.estado = 'listo';
        state.productos = action.payload;
        state.error = null;
      })
      .addCase(cargarProductos.rejected, (state, action) => {
        state.estado = 'error';
        state.error =
          action.payload ?? 'Ocurrió un error al cargar el catálogo.';
      });
  },
});

export default catalogoSlice.reducer;
