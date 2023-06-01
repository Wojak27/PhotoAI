import request from 'supertest';
import functions from 'firebase-functions-test'; // Change this import
import admin from 'firebase-admin';
import app from '../../../src/express_backend';
import { testBearerAdmin } from '../../../src/constants/testing';
import { ADMIN_BACKEND_PATHS, BACKEND_PATH } from '../../../src/constants/routes_backend';

const testEnv = functions();

beforeAll(() => {
  const serviceAccount = require('../service_account_key.json');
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

  describe('API_ADMIN_Editor_CreateProject_And_SaveImage_And_State', () => {
    it('should return 200 status code and success message on successful project creation', async () => {
      const response = await request(app)
        .post(ADMIN_BACKEND_PATHS.UPLOAD_IMAGE_AND_CREATE_PROJECT)
        .field('editorSettings', JSON.stringify({ projectName: 'Test Project' }))
        .attach('image', './test-image.png')
        .set('Authorization', `Bearer ${testBearerAdmin}`);
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Project created successfully');
    });

    it('should return 500 status code and error message on missing project state', async () => {
      const response = await request(app)
        .post(ADMIN_BACKEND_PATHS.UPLOAD_IMAGE_AND_CREATE_PROJECT)
        .attach('image', './test-image.png')
        .set('Authorization', `Bearer ${testBearerAdmin}`);
      expect(response.status).toBe(500);
      expect(response.body.error).toBe('Project state not provided');
    });

    it('should return 500 status code and error message on missing image file', async () => {
      const response = await request(app)
        .post(ADMIN_BACKEND_PATHS.UPLOAD_IMAGE_AND_CREATE_PROJECT)
        .field('editorSettings', JSON.stringify({ projectName: 'Test Project' }))
        .set('Authorization', `Bearer ${testBearerAdmin}`);
      expect(response.status).toBe(500);
      expect(response.body.error).toBe('File not provided');
    });

    it('should return 500 status code and error message on invalid image file', async () => {
      const response = await request(app)
        .post(ADMIN_BACKEND_PATHS.UPLOAD_IMAGE_AND_CREATE_PROJECT)
        .field('editorSettings', JSON.stringify({ projectName: 'Test Project' }))
        .attach('image', './invalid-image.txt')
        .set('Authorization', `Bearer ${testBearerAdmin}`);
      expect(response.status).toBe(500);
      expect(response.body.error).toBe('Invalid file type');
    });
  });

  describe('API_ADMIN_Upload_SVG_Background', () => {
    it('should return 200 status code and success message on successful SVG upload', async () => {
      const response = await request(app)
        .post(ADMIN_BACKEND_PATHS.UPLOAD_SVG_BACKGROUND)
        .attach('svgFile', 'test-background.svg')
        .set('Authorization', `Bearer ${testBearerAdmin}`);
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('SVG background uploaded successfully');
    });

    it('should return 500 status code and error message on missing SVG file', async () => {
      const response = await request(app)
        .post(ADMIN_BACKEND_PATHS.UPLOAD_SVG_BACKGROUND)
        .set('Authorization', `Bearer ${testBearerAdmin}`);
      expect(response.status).toBe(500);
      expect(response.body.error).toBe('File not provided');
    });

    it('should return 500 status code and error message on invalid SVG file', async () => {
      const response = await request(app)
        .post(ADMIN_BACKEND_PATHS.UPLOAD_SVG_BACKGROUND)
        .attach('svgFile', './invalid-background.txt')
        .set('Authorization', `Bearer ${testBearerAdmin}`);
      expect(response.status).toBe(500);
      expect(response.body.error).toBe('Invalid file type');
    });
  });
});