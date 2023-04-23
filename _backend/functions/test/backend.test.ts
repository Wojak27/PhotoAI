import functions from 'firebase-functions-test'; // Change this import
import request from 'supertest';
import admin from 'firebase-admin';
import app from '../src/express_backend';
import { testBearer, testBearerAdmin } from '../src/constants/testing';
import { ADMIN_BACKEND_PATHS, BACKEND_PATH } from '../src/constants/routes_backend';


const testEnv = functions();

beforeAll(() => {
  const serviceAccount = require('./service_account_key.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
});

afterAll(() => {
  testEnv.cleanup();
  admin.app().delete();
});

describe('Firebase Backend', () => {
  describe('Hello World', () => {
    it('should return "Hello from Firebase!"', async () => {
      const res = await request(app).get(BACKEND_PATH.HELLO_WORLD);
      expect(res.status).toEqual(200);
      expect(res.text).toEqual('Hello from Firebase!');
    });
  });

  describe('Admin Hello World', () => {
    it('should return "Hello Admin!" with valid credentials', async () => {
      const res = await request(app)
        .get(ADMIN_BACKEND_PATHS.HELLO_WORLD)
        .set('Authorization', `Bearer ${testBearerAdmin}`);

      expect(res.status).toEqual(200);
      expect(res.text).toEqual("Hello from Firebase! You've been authenticated!");
    });

    it('should return 403 without credentials', async () => {
      const res = await request(app).get(ADMIN_BACKEND_PATHS.HELLO_WORLD);
      expect(res.status).toEqual(403);
    });

    it('should return 403 with invalid credentials', async () => {
      const res = await request(app)
        .get(ADMIN_BACKEND_PATHS.HELLO_WORLD)
        .set('Authorization', `Bearer ${testBearer}`);

      expect(res.status).toEqual(403);
    });
  });
});
