import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { cargarProductos } from './catalogoSlice';
import { TarjetaProducto } from './TarjetaProducto';
import styles from './Catalogo.module.css';

interface CatalogoProps {
  cooperativaId: number;
}

/**
 * Renderiza el catálogo de productos de una cooperativa usando Redux Toolkit.
 */
export function Catalogo({ cooperativaId }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    void dispatch(cargarProductos(cooperativaId));
  }, [dispatch, cooperativaId]);

  if (estado === 'cargando' || estado === 'inicial') {
    return (
      <p className={styles.mensaje} role="status">
        Cargando catálogo...
      </p>
    );
  }

  if (estado === 'error') {
    return (
      <p className={styles.error} role="alert">
        {error ?? 'No se pudo cargar el catálogo.'}
      </p>
    );
  }

  if (productos.length === 0) {
    return (
      <p className={styles.mensaje}>
        No hay productos disponibles para esta cooperativa.
      </p>
    );
  }

  return (
    <section className={styles.seccion} aria-label="Catálogo de productos">
      <ul className={styles.grilla}>
        {productos.map((producto) => (
          <li key={producto.id} className={styles.item}>
            <TarjetaProducto producto={producto} />
          </li>
        ))}
      </ul>
    </section>
  );
}
