jest.mock('./firebase_db');
jest.mock('uuid');
jest.mock('firebase-admin', () => ({
  storage: jest.fn().mockReturnThis(),
  bucket: jest.fn().mockReturnThis(),
  deleteFiles: jest.fn().mockResolvedValue({}),
}));

import { v4 as uuidv4 } from 'uuid';
import admin from 'firebase-admin';
import { StorageRelationHandler } from '../../src/misc/storageRelationHandler';
import { FIRESTORE_COLLECTION } from '../../src/constants/routes_firestore';
import { DatabaseHandler } from '../../src/misc/firebase_db';

describe('StorageRelationHandler', () => {
  const originProjectID = 'test-originProjectID';
  const newProjectID = 'test-newProjectID';
  const uuid = 'test-uuid';
  const timestamp = Date.now();

  beforeEach(() => {
    jest.resetAllMocks();
    uuidv4.mockReturnValue(uuid);
  });

  it('creates new entry', async () => {
    await StorageRelationHandler.createNewEntry(originProjectID);

    expect(DatabaseHandler.setDocumentInCollection).toHaveBeenCalledWith(
      FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS,
      uuid,
      {
        origProjectID: originProjectID,
        linkedProjectID: originProjectID,
        timestamp: expect.any(Number),
      },
    );
  });

  it('adds new dependency when no existing entry', async () => {
    DatabaseHandler.getCollectionCount.mockResolvedValueOnce(0);

    await StorageRelationHandler.addNewDependency(originProjectID, newProjectID);

    expect(DatabaseHandler.setDocumentInCollection).toHaveBeenCalledTimes(2);
    expect(DatabaseHandler.setDocumentInCollection).toHaveBeenNthCalledWith(
      1,
      FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS,
      uuid,
      {
        origProjectID: originProjectID,
        linkedProjectID: originProjectID,
        timestamp: expect.any(Number),
      },
    );
    expect(DatabaseHandler.setDocumentInCollection).toHaveBeenNthCalledWith(
      2,
      FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS,
      uuid,
      {
        origProjectID: originProjectID,
        linkedProjectID: newProjectID,
        timestamp: expect.any(Number),
      },
    );
  });

  it('adds new dependency when existing entry and no existing relation', async () => {
    DatabaseHandler.getCollectionCount.mockResolvedValueOnce(1).mockResolvedValueOnce(0);

    await StorageRelationHandler.addNewDependency(originProjectID, newProjectID);

    expect(DatabaseHandler.setDocumentInCollection).toHaveBeenCalledTimes(1);
    expect(DatabaseHandler.setDocumentInCollection).toHaveBeenCalledWith(
      FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS,
      uuid,
      {
        origProjectID: originProjectID,
        linkedProjectID: newProjectID,
        timestamp: expect.any(Number),
      },
    );
  });

  it('removes dependency', async () => {
    DatabaseHandler.getCollectionIDs.mockResolvedValueOnce([uuid]);
    DatabaseHandler.getCollectionCount.mockResolvedValueOnce(0);

    await StorageRelationHandler.removeDependency(originProjectID, newProjectID);

    expect(DatabaseHandler.deleteDocumentFromCollection).toHaveBeenCalledWith(
      FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS,
      uuid,
    );
    // Check that file removal was attempted
    expect(admin.storage().bucket().deleteFiles).toHaveBeenCalled();
  });

  it('fails to add new dependency', async () => {
    DatabaseHandler.getCollectionCount.mockRejectedValueOnce(new Error());

    const result = await StorageRelationHandler.addNewDependency(originProjectID, newProjectID);

    expect(result).toBe(false);
  });

  it('fails to remove dependency', async () => {
    DatabaseHandler.getCollectionIDs.mockRejectedValueOnce(new Error());

    const result = await StorageRelationHandler.removeDependency(originProjectID, newProjectID);

    expect(result).toBe(false);
  });
});
