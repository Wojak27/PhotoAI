import { createInspirationProjectID, createUserProjectID, doesInspirationExistWithID, doesProjectExistWithID, doesUserProjectExistWithID } from "../../src/util/editor_util";


jest.mock('../../src/misc/firebase_db', () => ({
  DatabaseHandler: {
    doesDocumentExistInCollection: jest.fn(),
  },
}));

const { DatabaseHandler } = require('../../src/misc/firebase_db');

describe('Project ID creation', () => {
  test('createUserProjectID should return a string ending with "_bg"', () => {
    const id = createUserProjectID();
    expect(typeof id).toBe('string');
    expect(id).toMatch(/_bg$/);
  });

  test('createInspirationProjectID should return a string ending with "_inspiration"', () => {
    const id = createInspirationProjectID();
    expect(typeof id).toBe('string');
    expect(id).toMatch(/_inspiration$/);
  });
});

describe('Project existence checks', () => {
  const userUrl = 'user_table_url';  // replace these with your actual Firestore collection URLs
  const inspirationUrl = 'inspiration_table_url';

  beforeEach(() => {
    DatabaseHandler.doesDocumentExistInCollection.mockClear();
  });

  test('doesUserProjectExistWithID should call doesDocumentExistInCollection correctly', async () => {
    const mockID = 'mockID_bg';
    DatabaseHandler.doesDocumentExistInCollection.mockResolvedValue(true);

    const exists = await doesUserProjectExistWithID(mockID);

    expect(DatabaseHandler.doesDocumentExistInCollection).toHaveBeenCalledWith(userUrl, mockID);
    expect(exists).toBe(true);
  });

  test('doesInspirationExistWithID should call doesDocumentExistInCollection correctly', async () => {
    const mockID = 'mockID_inspiration';
    DatabaseHandler.doesDocumentExistInCollection.mockResolvedValue(false);

    const exists = await doesInspirationExistWithID(mockID);

    expect(DatabaseHandler.doesDocumentExistInCollection).toHaveBeenCalledWith(inspirationUrl, mockID);
    expect(exists).toBe(false);
  });

  test('doesProjectExistWithID should call doesDocumentExistInCollection correctly', async () => {
    const mockID = 'mockID';
    DatabaseHandler.doesDocumentExistInCollection.mockResolvedValue(true);

    const existsUser = await doesProjectExistWithID({ projectID: mockID, isUserProject: true });
    const existsInspiration = await doesProjectExistWithID({ projectID: mockID, isUserProject: false });

    expect(DatabaseHandler.doesDocumentExistInCollection).toHaveBeenCalledWith(userUrl, mockID);
    expect(existsUser).toBe(true);
    expect(DatabaseHandler.doesDocumentExistInCollection).toHaveBeenCalledWith(inspirationUrl, mockID);
    expect(existsInspiration).toBe(true);
  });
});







