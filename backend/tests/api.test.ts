import request from 'supertest';
import { app } from '../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Authentication Tests', () => {
  beforeAll(async () => {
    // Clear test database
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Test123!@#',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.username).toBe('testuser');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'Test123!@#',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
    });
  });
});

describe('Company Tests', () => {
  let authToken: string;

  beforeAll(async () => {
    // Login and get token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'Test123!@#',
      });
    authToken = loginResponse.body.token;
  });

  describe('POST /api/companies', () => {
    it('should create a new company', async () => {
      const response = await request(app)
        .post('/api/companies')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Company',
          taxNumber: '123456789',
          address: 'Test Address',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Test Company');
    });
  });
});

describe('Invoice Tests', () => {
  let authToken: string;
  let companyId: number;

  beforeAll(async () => {
    // Setup test data
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'Test123!@#',
      });
    authToken = loginResponse.body.token;
    
    const company = await prisma.company.findFirst({
      where: { name: 'Test Company' }
    });
    companyId = company!.id;
  });

  describe('POST /api/invoices', () => {
    it('should create a new invoice', async () => {
      const response = await request(app)
        .post('/api/invoices')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          companyId,
          items: [
            {
              description: 'Test Item',
              quantity: 1,
              unitPrice: 100,
              taxableItems: [
                {
                  taxType: 'VAT',
                  amount: 14,
                  subType: 'V001',
                  rate: 14
                }
              ]
            }
          ]
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('items');
    });
  });

  describe('POST /api/invoices/:id/submit', () => {
    it('should submit invoice to ETA', async () => {
      const invoice = await prisma.invoice.findFirst({
        where: { companyId }
      });

      const response = await request(app)
        .post(`/api/invoices/${invoice!.id}/submit`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status');
      expect(['SUBMITTED', 'REJECTED']).toContain(response.body.status);
    });
  });
});