import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TarjetaProducto } from './TarjetaProducto';
import type { Producto } from './types';

describe('TarjetaProducto', () => {
  it('muestra nombre, precio en pesos y stock cuando hay unidades disponibles', () => {
    const producto: Producto = {
      id: 1,
      nombre: 'Yerba mate orgánica 500g',
      precio: 4500,
      stock: 12,
    };

    render(<TarjetaProducto producto={producto} />);

    expect(
      screen.getByRole('heading', { name: 'Yerba mate orgánica 500g' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/\$\s?4\.500/)).toBeInTheDocument();
    expect(screen.getByText('Stock: 12')).toBeInTheDocument();
    expect(screen.queryByText('Sin stock')).not.toBeInTheDocument();
  });

  it('muestra "Sin stock" cuando el stock es 0', () => {
    const productoSinStock: Producto = {
      id: 2,
      nombre: 'Dulce de cayote artesanal 450g',
      precio: 3800,
      stock: 0,
    };

    render(<TarjetaProducto producto={productoSinStock} />);

    expect(
      screen.getByRole('heading', { name: 'Dulce de cayote artesanal 450g' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/\$\s?3\.800/)).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(screen.queryByText(/Stock: 0/)).not.toBeInTheDocument();
  });
});
