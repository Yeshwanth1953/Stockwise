import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

import app from '../src/app.js';
import User from '../src/models/User.js';
import Transaction from '../src/models/Transaction.js';

let adminToken;
let mentorToken;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({ email: { $in: ['test-admin2@example.com', 'test-mentor@example.com'] } });
  await Transaction.deleteMany({ category: 'Test Category' });

  const admin = await User.create({
    name: 'Test Admin 2',
    email: 'test-admin2@example.com',
    password: 'password123',
    role: 'admin',
  });
  const mentor = await User.create({
    name: 'Test Mentor',
    email: 'test-mentor@example.com',
    password: 'password123',
    role: 'mentor',
  });

  const adminRes = await request(app)
    .post('/api/auth/login')
    .send({ email: admin.email, password: 'password123' });
  adminToken = adminRes.body.data.token;

  const mentorRes = await request(app)
    .post('/api/auth/login')
    .send({ email: mentor.email, password: 'password123' });
  mentorToken = mentorRes.body.data.token;
});

afterAll(async () => {
  await Transaction.deleteMany({ category: 'Test Category' });
  await User.deleteMany({ email: { $in: ['test-admin2@example.com', 'test-mentor@example.com'] } });
  await mongoose.connection.close();
});

describe('Transactions and role-based access', () => {
  it('lets an admin record a transaction', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ type: 'expense', amount: 500, category: 'Test Category' });

    expect(res.status).toBe(201);
    expect(res.body.data.amount).toBe(500);
  });

  it('blocks a mentor (read-only role) from recording a transaction', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ type: 'expense', amount: 500, category: 'Test Category' });

    expect(res.status).toBe(403);
  });

  it('lets a mentor read transactions', async () => {
    const res = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${mentorToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('Dashboard summary', () => {
  it('returns real aggregated finance totals, not static numbers', async () => {
    await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ type: 'budget', amount: 1000, category: 'Test Category' });

    const res = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.finance.totalBudget).toBeGreaterThanOrEqual(1000);
    expect(res.body.data).toHaveProperty('inventory');
    expect(res.body.data).toHaveProperty('recentTransactions');
  });
});
