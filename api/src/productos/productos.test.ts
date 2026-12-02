import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { DatabaseSync } from 'node:sqlite';
import type { Express } from 'express';
import { crearApp } from '../app.js';
import { crearBaseDeDatos } from '../db.js';

describe('GET /api/productos', () => {
  let db: DatabaseSync;
  let app: Express;

  beforeEach(() => {
    db = crearBaseDeDatos(':memory:');
    app = crearApp(db);

    const insert = db.prepare(`
      INSERT INTO productos (cooperativa_id, nombre, precio, stock, costo_interno, notas_privadas)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    // 25 productos para la cooperativa 1 (para probar paginación de a 20)
    for (let i = 1; i <= 25; i += 1) {
      insert.run(
        1,
        `Producto Andino ${i}`,
        1000 * i,
        i % 5 === 0 ? 0 : i,
        500 * i,
        `Nota interna ${i}`,
      );
    }

    // 2 productos para la cooperativa 2 (no deben mezclarse)
    insert.run(2, 'Producto Otra Coop 1', 3500, 4, 2000, 'Privado');
    insert.run(2, 'Producto Otra Coop 2', 4200, 8, 2500, 'Privado');
  });

  afterEach(() => {
    db.close();
  });

  it('devuelve 200 con productos filtrados por cooperativaId, paginados de a 20 y solo columnas públicas', async () => {
    const resPagina1 = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '1' });

    expect(resPagina1.status).toBe(200);
    expect(resPagina1.body.pagina).toBe(1);
    expect(resPagina1.body.porPagina).toBe(20);
    expect(resPagina1.body.productos).toHaveLength(20);

    const primero = resPagina1.body.productos[0];
    expect(Object.keys(primero).sort()).toEqual(['id', 'nombre', 'precio', 'stock']);
    expect(primero).toMatchObject({
      nombre: 'Producto Andino 1',
      precio: 1000,
      stock: 1,
    });
    expect(primero).not.toHaveProperty('costo_interno');
    expect(primero).not.toHaveProperty('notas_privadas');
    expect(primero).not.toHaveProperty('cooperativa_id');

    const resPagina2 = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '1', pagina: '2' });

    expect(resPagina2.status).toBe(200);
    expect(resPagina2.body.pagina).toBe(2);
    expect(resPagina2.body.productos).toHaveLength(5);
    expect(resPagina2.body.productos[0].nombre).toBe('Producto Andino 21');
  });

  it('devuelve 400 con { error } cuando falta cooperativaId', async () => {
    const res = await request(app).get('/api/productos');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: expect.any(String),
    });
  });

  it('devuelve 400 con { error } cuando cooperativaId no es un entero positivo', async () => {
    const res = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '1 OR 1=1' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: expect.any(String),
    });
  });

  it('devuelve 400 con { error } cuando pagina es inválida (0 o texto)', async () => {
    const resCero = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '1', pagina: '0' });

    expect(resCero.status).toBe(400);
    expect(resCero.body).toEqual({
      error: expect.any(String),
    });

    const resTexto = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '1', pagina: 'segunda' });

    expect(resTexto.status).toBe(400);
    expect(resTexto.body).toEqual({
      error: expect.any(String),
    });
  });
});
