import type { Producto } from './types';
import styles from './TarjetaProducto.module.css';

interface TarjetaProductoProps {
  producto: Producto;
}

const formateadorPesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

/**
 * Muestra un producto del catálogo con su nombre, precio en pesos y estado de stock.
 */
export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  const sinStock = producto.stock === 0;
  const precioFormateado = formateadorPesos.format(producto.precio);

  return (
    <article className={styles.tarjeta} aria-label={producto.nombre}>
      <h3 className={styles.nombre}>{producto.nombre}</h3>
      <p className={styles.precio}>{precioFormateado}</p>
      <p className={sinStock ? styles.sinStock : styles.stock}>
        {sinStock ? 'Sin stock' : `Stock: ${producto.stock}`}
      </p>
    </article>
  );
}
