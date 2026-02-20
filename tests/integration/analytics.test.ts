import request from 'supertest';
import app from '../../src/app';
import { prisma } from '../setup';

let businessId: string;

beforeAll(async () => {
  // Create a business for testing
  const userRes = await request(app)
    .post('/api/auth/register')
    .send({
      email: 'analytics@example.com',
      password: 'password123',
    });
  const token = userRes.body.token;
  const businessRes = await request(app)
    .post('/api/businesses')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'Analytics Business',
      category: 'Other',
      whatsappNumber: '+1234567890',
      campusLocation: 'Test Campus',
    });
  businessId = businessRes.body.id;
});

describe('Analytics Controller', () => {
  describe('POST /api/analytics/view', () => {
    it('should track a view', async () => {
      const res = await request(app)
        .post('/api/analytics/view')
        .send({ businessId });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('View tracked');

      // Verify in database
      const view = await prisma.view.findFirst({
        where: { businessId },
      });
      expect(view).not.toBeNull();
    });

    it('should return 400 for invalid businessId', async () => {
      const res = await request(app)
        .post('/api/analytics/view')
        .send({ businessId: 'invalid' });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/analytics/click', () => {
    it('should track a click', async () => {
      const res = await request(app)
        .post('/api/analytics/click')
        .send({ businessId });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('Click tracked');

      const click = await prisma.click.findFirst({
        where: { businessId },
      });
      expect(click).not.toBeNull();
    });
  });

  describe('POST /api/analytics/share', () => {
    it('should track a share', async () => {
      const res = await request(app)
        .post('/api/analytics/share')
        .send({ businessId });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('Share tracked');

      const share = await prisma.share.findFirst({
        where: { businessId },
      });
      expect(share).not.toBeNull();
    });
  });
});
