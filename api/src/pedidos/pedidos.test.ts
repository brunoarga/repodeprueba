import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { DatabaseSync } from 'node:sqlite';
import type { Express } from 'express';
import { crearApp } from '../app.js';
import { crearBaseDeDatos } from '../db.js';

describe('POST /pedidos (integración)', () => {
  let db: DatabaseSync;
  let app: Express;

  beforeEach(() => {
    db = crearBaseDeDatos(':memory:');
    app = crearApp(db);

    const insert = db.prepare(`
      INSERT INTO productos (cooperativa_id, nombre, precio, stock, costo_interno, notas_privadas)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insert.run(1, 'Yerba mate orgánica 500g', 4500, 10, 2800, 'Lote A');
    insert.run(1, 'Miel de monte 1kg', 7200, 2, 4600, 'Lote B');
    insert.run(1, 'Dulce de cayote 450g', 3800, 0, 2100, 'Sin stock');
    insert.run(2, 'Aceite de oliva 500ml', 9800, 6, 6100, 'Otra cooperativa');
  });

  afterEach(() => {
    db.close();
  });

  it('devuelve 201 al crear un pedido válido y descuenta el stock en SQLite', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        cooperativaId: 1,
        clienteNombre: 'María López',
        clienteContacto: 'maria@ejemplo.com',
        items: [
          { productoId: 1, cantidad: 3 },
          { productoId: 2, cantidad: 2 },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      cooperativaId: 1,
      clienteNombre: 'María López',
      clienteContacto: 'maria@ejemplo.com',
      estado: 'recibido',
      total: 27900,
    });
    expect(res.body.items).toHaveLength(2);

    const stockYerba = db
      .prepare('SELECT stock FROM productos WHERE id = ?')
      .get(1) as { stock: number };
    const stockMiel = db
      .prepare('SELECT stock FROM productos WHERE id = ?')
      .get(2) as { stock: number };

    expect(stockYerba.stock).toBe(7);
    expect(stockMiel.stock).toBe(0);
  });

  it('devuelve 400 con { error } cuando los datos del pedido son inválidos', async () => {
    const resVacio = await request(app)
      .post('/pedidos')
      .send({
        cooperativaId: 1,
        clienteNombre: 'María López',
        clienteContacto: 'maria@ejemplo.com',
        items: [],
      });

    expect(resVacio.status).toBe(400);
    expect(resVacio.body).toEqual({ error: expect.any(String) });

    const resCantidadInvalida = await request(app)
      .post('/pedidos')
      .send({
        cooperativaId: 1,
        clienteNombre: 'María López',
        clienteContacto: 'maria@ejemplo.com',
        items: [{ productoId: 1, cantidad: 0 }],
      });

    expect(resCantidadInvalida.status).toBe(400);
    expect(resCantidadInvalida.body).toEqual({ error: expect.any(String) });
  });

  it('devuelve 409 con { error } cuando no alcanza el stock y hace rollback completo', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        cooperativaId: 1,
        clienteNombre: 'Carlos Ruiz',
        clienteContacto: 'carlos@ejemplo.com',
        items: [
          { productoId: 1, cantidad: 4 },
          { productoId: 2, cantidad: 5 }, // solo hay 2
        ],
      });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: expect.any(String) });

    // Verifica que el stock de producto 1 NO se descontó (atomicidad)
    const stockYerba = db
      .prepare('SELECT stock FROM productos WHERE id = ?')
      .get(1) as { stock: number };
    expect(stockYerba.stock).toBe(10);

    const cantidadPedidos = db
      .prepare('SELECT COUNT(*) AS total FROM pedidos')
      .get() as { total: number };
    expect(cantidadPedidos.total).toBe(0);
  });

  it('rechaza con 403 cuando un pedido intenta incluir un producto de otra cooperativa y no descuenta su stock', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        cooperativaId: 1,
        clienteNombre: 'Ana Gómez',
        clienteContacto: 'ana@ejemplo.com',
        items: [{ productoId: 4, cantidad: 2 }], // producto 4 pertenece a cooperativa 2
      });

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: expect.any(String) });

    const stockOtraCoop = db
      .prepare('SELECT stock FROM productos WHERE id = ?')
      .get(4) as { stock: number };
    expect(stockOtraCoop.stock).toBe(6);
  });

  it('devuelve 400 en JSON con { error } y sin stack trace ante un JSON malformado', async () => {
    const res = await request(app)
      .post('/pedidos')
      .set('Content-Type', 'application/json')
      .send('{ "cooperativaId": ');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: expect.any(String) });
    expect(res.text).not.toContain('SyntaxError');
  });
});
