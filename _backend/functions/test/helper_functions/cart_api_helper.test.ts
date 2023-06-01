import { deleteCarts, getSnapshot, isProjectIDValid, sendReminderCart } from "../../src/helper_functions/cart_api_helper";

// Mock the methods
const mockDoesUserProjectExistWithID = jest.fn();
const mockDoesInspirationExistWithID = jest.fn();

jest.mock('../../src/helper_functions/cart_api_helper', () => ({ // replace with the actual path to your file
    ...jest.requireActual('./your_file'), // replace with the actual path to your file
    doesUserProjectExistWithID: mockDoesUserProjectExistWithID,
    doesInspirationExistWithID: mockDoesInspirationExistWithID,
}));

describe('isProjectIDValid', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should return false if projectID does not include _inspiration or _bg', async () => {
        const result = await isProjectIDValid('test');
        expect(result).toBe(false);
    });

    it('should return false if projectID includes _inspiration but the last string slice length is not 2', async () => {
        mockDoesUserProjectExistWithID.mockResolvedValue(true);
        const result = await isProjectIDValid('test_inspiration');
        expect(result).toBe(false);
    });

    it('should return false if projectID includes _inspiration but the project does not exist', async () => {
        mockDoesUserProjectExistWithID.mockResolvedValue(false);
        const result = await isProjectIDValid('test123_inspiration');
        expect(result).toBe(false);
    });

    it('should return false if projectID includes _bg but the last string slice length is not 2', async () => {
        mockDoesInspirationExistWithID.mockResolvedValue(true);
        const result = await isProjectIDValid('test_bg');
        expect(result).toBe(false);
    });

    it('should return false if projectID includes _bg but the inspiration does not exist', async () => {
        mockDoesInspirationExistWithID.mockResolvedValue(false);
        const result = await isProjectIDValid('test123_bg');
        expect(result).toBe(false);
    });

    it('should return true if projectID is valid and project or inspiration exists', async () => {
        mockDoesUserProjectExistWithID.mockResolvedValue(true);
        mockDoesInspirationExistWithID.mockResolvedValue(true);
        const result = await isProjectIDValid('test123_inspiration');
        const result2 = await isProjectIDValid('test123_bg');
        expect(result).toBe(true);
        expect(result2).toBe(true);
    });
});


/**
 Note: Please replace './your_file' with the actual path to your file.

Also note: Real world tests should be more comprehensive, testing edge cases and potential errors, 
as well as asserting the function calls are done with the correct parameters. 
In this example, we're only testing the "happy path".
 */
const mockFirestore = {
  collection: jest.fn(),
};
const mockCollectionReference = {
  where: jest.fn(),
};
const mockQuery = {
  get: jest.fn(),
};
const mockDocumentSnapshot = {
  data: jest.fn(),
  ref: {
    update: jest.fn(),
    path: 'test/path',
  },
};
const mockDocumentData = {
  userEmail: 'test@email.com',
  reminded: false,
};
const mockDeleteCartAndContents = jest.fn();
const mockSendReminderEmailToAddress = jest.fn();

jest.mock('firebase-admin', () => ({
  firestore: () => mockFirestore,
}));

jest.mock('./your_file', () => ({ // replace with your actual path
  ...jest.requireActual('./your_file'), // replace with your actual path
  deleteCartAndContents: mockDeleteCartAndContents,
  sendReminderEmailToAddress: mockSendReminderEmailToAddress,
}));

beforeEach(() => {
  mockFirestore.collection.mockReturnValue(mockCollectionReference);
  mockCollectionReference.where.mockReturnValue(mockQuery);
  mockQuery.get.mockResolvedValue({
    docs: [mockDocumentSnapshot],
  });
  mockDocumentSnapshot.data.mockReturnValue(mockDocumentData);
});

afterEach(() => {
  jest.clearAllMocks();
});

describe('deleteCarts', () => {
  it('should delete the cart and its contents', async () => {
    await deleteCarts('testCollectionCart', 'testCollectionEditorSettings', 1000);
    expect(mockDeleteCartAndContents).toHaveBeenCalled();
  });
});

describe('sendReminderCart', () => {
  it('should send a reminder email if the user email exists and the user is not reminded yet', async () => {
    await sendReminderCart('testCollection', 1000);
    expect(mockSendReminderEmailToAddress).toHaveBeenCalled();
    expect(mockDocumentSnapshot.ref.update).toHaveBeenCalledWith({ reminded: true });
  });
});

describe('getSnapshot', () => {
  it('should return a snapshot', async () => {
    const result = await getSnapshot('testCollection', 1000);
    expect(result).toEqual({ docs: [mockDocumentSnapshot] });
  });
});


import { Cart_Add_UserProject, Cart_SaveProjectSettingsAndReturnCart } from './your_file'; // replace with your actual path
import { v4 as uuidv4 } from 'uuid';

const mockFirestore = {
  collection: jest.fn(),
};
const mockCollectionReference = {
  doc: jest.fn(),
};
const mockDocumentReference = {
  get: jest.fn(),
  set: jest.fn(),
};
const mockDocumentSnapshot = {
  data: jest.fn(),
};
const mockEDITOR_FUNCTION_SaveEditorProject = jest.fn();
const mockCart_GetCartItems = jest.fn();
const mockUuid = jest.fn();

jest.mock('firebase-admin', () => ({
  firestore: () => mockFirestore,
}));

jest.mock('uuid', () => ({
  v4: mockUuid,
}));

jest.mock('./your_file', () => ({ // replace with your actual path
  ...jest.requireActual('./your_file'), // replace with your actual path
  EDITOR_FUNCTION_SaveEditorProject: mockEDITOR_FUNCTION_SaveEditorProject,
  Cart_GetCartItems: mockCart_GetCartItems,
}));

beforeEach(() => {
  mockFirestore.collection.mockReturnValue(mockCollectionReference);
  mockCollectionReference.doc.mockReturnValue(mockDocumentReference);
  mockDocumentReference.get.mockResolvedValue(mockDocumentSnapshot);
  mockUuid.mockReturnValue('testCartId');
});

afterEach(() => {
  jest.clearAllMocks();
});

describe('Cart_Add_UserProject', () => {
  it('should add a user project to the cart', async () => {
    const result = await Cart_Add_UserProject('testProductId');
    expect(result).toEqual({ cartID: 'testCartId', cartState: expect.anything() });
    expect(mockDocumentReference.set).toHaveBeenCalled();
  });

  it('should return null if there is an error', async () => {
    mockDocumentReference.set.mockImplementationOnce(() => { throw new Error('Test Error') });
    const result = await Cart_Add_UserProject('testProductId');
    expect(result).toBeNull();
  });
});

describe('Cart_SaveProjectSettingsAndReturnCart', () => {
  // Mock Express.js 'Response' object
  const mockRes = {
    status: jest.fn(() => mockRes),
    send: jest.fn(() => mockRes),
  };

  it('should save project settings and return the cart', async () => {
    mockEDITOR_FUNCTION_SaveEditorProject.mockResolvedValueOnce();
    mockCart_GetCartItems.mockResolvedValueOnce(mockRes);
    const result = await Cart_SaveProjectSettingsAndReturnCart('testProjectId', {}, mockFirestore, null, mockRes);
    expect(result).toEqual(mockRes);
    expect(mockEDITOR_FUNCTION_SaveEditorProject).toHaveBeenCalled();
    expect(mockCart_GetCartItems).toHaveBeenCalled();
  });

  // Write more test cases for the other paths in the Cart_SaveProjectSettingsAndReturnCart function
});
a