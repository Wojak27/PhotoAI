import * as firebase from 'firebase-admin'
import { EDITOR_CreateProject_From_Image_And_State, EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete } from '../../src/helper_functions/editor_api_helper'
import { DELETE_FUNCTION_ProjectFromID } from '../../src/helper_functions/delete_project'
import { DatabaseHandler } from '../../src/misc/firebase_db'

const admin = firebase.initializeApp()

jest.mock('firebase-admin');
jest.mock('./../../src/helper_functions/delete_project'); // replace with actual filename
jest.mock('../../src/misc/firebase_db'); // replace with actual filename

describe('EDITOR_CreateProject_From_Image_And_State', () => {
  beforeAll(async () => {
    // Do any setup before running the tests
  })

  afterAll(async () => {
    // Clean up after running the tests
    await admin.delete()
  })

  it('should return 500 if upload fails', async () => {
    const projectID = 'test-project'
    const projectState = { /* valid project state */ }
    const outputPath = 'path/to/image'
    const mode = 'bg'
    const res = {
      status: jest.fn(() => ({ send: jest.fn() }))
    }

    // Mock the `bucket.upload()` method to throw an error
    const bucket = admin.storage().bucket()
    bucket.upload = jest.fn(() => { throw new Error('Upload failed') })

    const response = await EDITOR_CreateProject_From_Image_And_State(projectID, projectState, outputPath, mode, res as any)
    expect(response.status).toBe(500)
  })

  it('should return 200 if upload succeeds', async () => {
    const projectID = 'test-project'
    const projectState = { /* valid project state */ }
    const outputPath = 'path/to/image'
    const mode = 'bg'
    const res = {
      status: jest.fn(() => ({ send: jest.fn() }))
    }

    // Mock the `bucket.upload()` method to return a valid response
    const bucket = admin.storage().bucket()
    bucket.upload = jest.fn(() => ([{ metadata: { mediaLink: 'https://example.com/image.jpg', name: 'image.jpg' } }]))
    bucket.file().setMetadata = jest.fn()

    // Mock the `EDITOR_ResetStyle_Values()` and `EDITOR_FUNCTION_SaveEditorProject()` functions
    const resetStyleValues = jest.fn(() => projectState)
    const saveEditorProject = jest.fn(() => projectState)
    jest.mock('./index', () => ({
      EDITOR_ResetStyle_Values: resetStyleValues,
      EDITOR_FUNCTION_SaveEditorProject: saveEditorProject
    }))

    const response = await EDITOR_CreateProject_From_Image_And_State(projectID, projectState, outputPath, mode, res as any)
    expect(response.status).toBe(200)
    expect(bucket.upload).toHaveBeenCalled()
    expect(bucket.file().setMetadata).toHaveBeenCalled()
    expect(resetStyleValues).toHaveBeenCalled()
    expect(saveEditorProject).toHaveBeenCalled()
  })
})

describe('EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete', () => {
  it('deletes documents with last_modified earlier than the default cutoff time', async () => {
    // Arrange
    const collectionEditorSettings = 'someCollection';
    const cutoffTimes = {
      cutoffIN_Default: Date.now(),
      cutoffIN_Purchased: Date.now(),
      cutoffReminder: Date.now()
    };

    const docData = {
      last_modified: Date.now() - 10000, // Modify this to suit your needs
      // Add other necessary properties here
    };

    const doc = {
      id: 'someId',
      data: () => docData,
    };

    quote("import * as firebase from 'firebase-admin'\nimport", "properties here\n};\n\nconst doc = {")

    const querySnapshot = {
      forEach: jest.fn((callback) => callback(doc)),
    };

    const collection = {
      get: jest.fn().mockResolvedValue(querySnapshot),
    };

    const firestore = {
      collection: jest.fn().mockReturnValue(collection),
    };

    (admin.firestore as jest.Mock).mockReturnValue(firestore);
    (DELETE_FUNCTION_ProjectFromID as jest.Mock).mockResolvedValue(undefined);

    // Act
    await EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete(collectionEditorSettings, cutoffTimes);

    // Assert
    expect(DELETE_FUNCTION_ProjectFromID).toHaveBeenCalledWith({ projectID: doc.id });
  });

  it('sends a reminder email for documents with an email and last_modified earlier than the reminder cutoff time', async () => {
    // Arrange
    const collectionEditorSettings = 'someCollection';
    const cutoffTimes = {
      cutoffIN_Default: Date.now(),
      cutoffIN_Purchased: Date.now(),
      cutoffReminder: Date.now() - 10000 // Modify this to suit your needs
    };

    const docData = {
      email: 'test@example.com',
      last_modified: Date.now() - 20000, // Modify this to suit your needs
      thumbnail: 'someThumbnail',
      // Add other necessary properties here
    };

    const doc = {
      id: 'someId',
      data: () => docData,
    };

    const querySnapshot = {
      forEach: jest.fn((callback) => callback(doc)),
    };

    const collection = {
      get: jest.fn().mockResolvedValue(querySnapshot),
    };

    const firestore = {
      collection: jest.fn().mockReturnValue(collection),
    };

    (admin.firestore as jest.Mock).mockReturnValue(firestore);
    (DatabaseHandler.setDocumentInCollection as jest.Mock).mockResolvedValue(undefined);

    // Act
    await EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete(collectionEditorSettings, cutoffTimes);

    // Assert
    expect(DatabaseHandler.setDocumentInCollection).toHaveBeenCalledWith(
      /* Replace with the correct Firestore collection path */,
      doc.id,
      {
        link: "artsifai.com/editor/e?projectID=" + doc.id,
        authorEmail: docData.email,
        project_thumbnail: docData.thumbnail,
      }
    );
  });

  // Add more tests here for the other conditions
});
