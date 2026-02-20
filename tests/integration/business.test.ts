import request from 'supertest';
import app from '../../src/app';
import { prisma } from '../setup';

let authToken: string;
let userId: string;

beforeAll(async () => {
  // Register a user for protected routes
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      email: 'businessowner@example.com',
      password: 'password123',
    });
  authToken = res.body.token;
  userId = res.body.userId;
});

describe('Business Controller', () => {
  describe('POST /api/businesses', () => {
    it('should create a business profile', async () => {
      const res = await request(app)
        .post('/api/businesses')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Business',
          category: 'Food & Beverage',
          whatsappNumber: '+1234567890',
          campusLocation: 'Main Campus',
          description: 'A test business',
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.name).toBe('Test Business');

      // Verify in database
      const business = await prisma.business.findUnique({
        where: { userId },
      });
      expect(business).not.toBeNull();
    });

    it('should return 409 if user already has a business', async () => {
      // Note: First creation happened in the previous test IF they run in order,
      // but each test should ideally be independent or we should be careful.
      // Here we assume the user created in beforeAll is use.

      // Try again
      const res = await request(app)
        .post('/api/businesses')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Second Business',
          category: 'Tutoring',
          whatsappNumber: '+1234567890',
          campusLocation: 'Main Campus',
        });

      expect(res.status).toBe(409);
      expect(res.body.error).toBe('User already has a business profile');
    });

    it('should return 401 without token', async () => {
      const res = await request(app)
        .post('/api/businesses')
        .send({
          name: 'Unauthorized Business',
          category: 'Food & Beverage',
          whatsappNumber: '+1234567890',
          campusLocation: 'Main Campus',
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/businesses', () => {
    it('should list all businesses', async () => {
      const res = await request(app).get('/api/businesses');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should filter by category', async () => {
      const res = await request(app).get('/api/businesses?category=Food%20%26%20Beverage');
      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/businesses/:id', () => {
    let businessId: string;

    beforeAll(async () => {
      const business = await prisma.business.findFirst();
      businessId = business!.id;
    });

    it('should return business details', async () => {
      const res = await request(app).get(`/api/businesses/${businessId}`);
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('name');
      expect(res.body).toHaveProperty('_count');
    });

    it('should return 404 for invalid ID', async () => {
      const res = await request(app).get('/api/businesses/invalid-id');
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/businesses/me', () => {
    it('should return the authenticated user\'s business', async () => {
      const res = await request(app)
        .get('/api/businesses/me')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('userId', userId);
    });

    it('should return 404 if user has no business', async () => {
      const newUserRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'nobusiness@example.com',
          password: 'password123',
        });
      const newToken = newUserRes.body.token;

      const res = await request(app)
        .get('/api/businesses/me')
        .set('Authorization', `Bearer ${newToken}`);
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/businesses/:id', () => {
    it('should update business', async () => {
      const business = await prisma.business.findFirst({ where: { userId } });
      const res = await request(app)
        .put(`/api/businesses/${business!.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated Name' });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Name');
    });

    it('should return 403 if not owner', async () => {
      const otherRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'other@example.com',
          password: 'password123',
        });
      const otherToken = otherRes.body.token;
      const otherBusiness = await prisma.business.create({
        data: {
          name: 'Other Business',
          category: 'Other',
          whatsappNumber: '+1111111111',
          campusLocation: 'Other Campus',
          userId: otherRes.body.userId,
        },
      });

      const res = await request(app)
        .put(`/api/businesses/${otherBusiness.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Hacked' });

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/businesses/:id', () => {
    it('should delete business', async () => {
      const business = await prisma.business.findFirst({ where: { userId } });
      const res = await request(app)
        .delete(`/api/businesses/${business!.id}`)
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.status).toBe(204);

      const deleted = await prisma.business.findUnique({ where: { id: business!.id } });
      expect(deleted).toBeNull();
    });
  });
});
