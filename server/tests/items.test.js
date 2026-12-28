import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

import app from '../src/app.js';
import User from '../src/models/User.js';
import InventoryItem from '../src/models/InventoryItem.js';

// These integration tests hit a real MongoDB instance (the same one configured
// in server/.env) and clean up after themselves. They are intentionally few
// and focused on the critical workflows, given the project's time budget -
// see README "Testing" section for what is covered by manual testing instead.

let adminToken;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({ email: 'test-admin@example.com' });
  await InventoryItem.deleteMany({ name: /^Test Item/ });

  const admin = await User.create({
    name: 'Test Admin',
    email: 'test-admin@example.com',
    password: 'password123',
    role: 'admin',
  });

  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: admin.email, password: 'password123' });
  adminToken = res.body.data.token;
});

afterAll(async () => {
  await InventoryItem.deleteMany({ name: /^Test Item/ });
  await User.deleteMany({ email: 'test-admin@example.com' });
  await mongoose.connection.close();
});

describe('Inventory items', () => {
  it('rejects creating an item without required fields', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ category: 'consumable' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('creates an item and returns it with the computed isLowStock flag', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Item - Screws',
        category: 'consumable',
        quantity: 2,
        minThreshold: 5,
        purchasePrice: 10,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Test Item - Screws');
    expect(res.body.data.isLowStock).toBe(true);
  });

  it('rejects requests with no auth token', async () => {
    const res = await request(app).get('/api/items');
    expect(res.status).toBe(401);
  });
});
