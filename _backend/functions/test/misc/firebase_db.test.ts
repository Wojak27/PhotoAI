import * as admin from 'firebase-admin';
import * as crypto from 'crypto';
import { DatabaseHandler } from '../../src/misc/firebase_db';

jest.mock('firebase-admin', () => {
  return {
    firestore: jest.fn().mockReturnThis(),
    collection: jest.fn().mockReturnThis(),
    doc: jest.fn().mockReturnThis(),
    get: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    exists: true,
    data: jest.fn().mockReturnValue({}),
  };
});

jest.mock('crypto', () => {
  return {
    createHmac: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    digest: jest.fn().mockReturnValue('encrypted_value'),
  };
});

describe('DatabaseHandler', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('setDocumentInCollection should return true when document is set successfully', async () => {
    const result = await DatabaseHandler.setDocumentInCollection('collectionName', 'documentName', {});
    expect(result).toBe(true);
    expect(admin.firestore).toHaveBeenCalled();
    expect(admin.collection).toHaveBeenCalledWith('collectionName');
    expect(admin.doc).toHaveBeenCalledWith('documentName');
    expect(admin.set).toHaveBeenCalled();
  });

  it('setDocumentInCollection should return false when an error is thrown', async () => {
    admin.set.mockImplementationOnce(() => {
      throw new Error();
    });

    const result = await DatabaseHandler.setDocumentInCollection('collectionName', 'documentName', {});
    expect(result).toBe(false);
    expect(admin.firestore).toHaveBeenCalled();
    expect(admin.collection).toHaveBeenCalledWith('collectionName');
    expect(admin.doc).toHaveBeenCalledWith('documentName');
    expect(admin.set).toHaveBeenCalled();
  });

  it('doesDocumentExistInCollection should return true when document exists', async () => {
    const result = await DatabaseHandler.doesDocumentExistInCollection('collectionName', 'documentName');
    expect(result).toBe(true);
    expect(admin.firestore).toHaveBeenCalled();
    expect(admin.collection).toHaveBeenCalledWith('collectionName');
    expect(admin.doc).toHaveBeenCalledWith('documentName');
    expect(admin.get).toHaveBeenCalled();
  });

  it('encryptValue should return encrypted string', () => {
    const result = DatabaseHandler.encryptValue('message');
    expect(result).toBe('encrypted_value');
    expect(crypto.createHmac).toHaveBeenCalledWith('sha256', process.env.CRYPTO_HASH as string);
    expect(crypto.update).toHaveBeenCalledWith('message');
    expect(crypto.digest).toHaveBeenCalledWith('base64');
  });
});
