import { Readable } from "stream";
import admin from 'firebase-admin';
import * as gcs from '@google-cloud/storage';
import sharp from "sharp";
import { v4 as uuidv4 } from 'uuid';
import StorageManagerHelper from "../../src/misc/firebase_storage";

jest.mock('@google-cloud/storage');
jest.mock('firebase-admin');
jest.mock('sharp');
jest.mock('uuid');

describe('StorageManagerHelper', () => {
  let helper: StorageManagerHelper;
  let mockStorage: jest.Mocked<gcs.Storage>;
  let mockBucket: jest.Mocked<gcs.Bucket>;
  let mockFile: jest.Mocked<gcs.File>;

  beforeEach(() => {
    jest.resetAllMocks();

    mockFile = {
      createReadStream: jest.fn(),
      copy: jest.fn(),
      exists: jest.fn().mockReturnValue(true),
      get: jest.fn(),
      setMetadata: jest.fn(),
    } as unknown as jest.Mocked<gcs.File>;

    mockBucket = {
      getFiles: jest.fn(),
      deleteFiles: jest.fn(),
      file: jest.fn().mockReturnValue(mockFile),
      upload: jest.fn(),
    } as unknown as jest.Mocked<gcs.Bucket>;

    mockStorage = {
      bucket: jest.fn().mockReturnValue(mockBucket),
    } as unknown as jest.Mocked<gcs.Storage>;

    admin.storage = jest.fn().mockReturnValue({
      bucket: jest.fn().mockReturnValue(mockBucket),
    });

    gcs.Storage = jest.fn().mockImplementation(() => mockStorage);

    helper = new StorageManagerHelper();
  });

  // Test cases for the different methods will go here

  it('should list files', async () => {
    const mockFilesResponse: gcs.GetFilesResponse = [
      [], // replace with mock File[] data
      {}, // replace with mock apiResponse data
    ];
    mockBucket.getFiles.mockResolvedValue(mockFilesResponse);

    const prefix = 'test-prefix';
    const delimiter = '/';
    const result = await helper.listFiles(prefix, delimiter);

    expect(result).toEqual(mockFilesResponse);
    expect(mockBucket.getFiles).toHaveBeenCalledWith({ prefix, delimiter });
  });

  it('should delete files', async () => {
    const prefix = 'test-prefix';
    const delimiter = '/';
    await helper.deleteFiles(prefix, delimiter);
    expect(mockBucket.deleteFiles).toHaveBeenCalledWith({ prefix, delimiter, force: true });
  });

  it('should save image from email', async () => {
    const mockFile = {
      path: 'test-path'
    };
    const uuid = 'test-uuid';
    uuidv4.mockReturnValue(uuid);
    sharp.mockResolvedValue({
      resize: jest.fn().mockResolvedValue({
        toFile: jest.fn(),
      }),
    });
    mockBucket.upload.mockResolvedValue([
      {
        metadata: {
          mediaLink: 'test-mediaLink',
          name: 'test-name',
        },
      },
    ]);
    const result = await StorageManagerHelper.saveImageFromEmail(mockFile);
    expect(result).toBe('test-mediaLink');
  });

  it('should copy files in folder', async () => {
    const fromFolder = 'test-fromFolder';
    const toFolder = 'test-toFolder';
    mockBucket.getFiles.mockResolvedValue([[]]);
    const result = await helper.copyFilesInFolder(fromFolder, toFolder);
    expect(result).toEqual([]);
  });

  it('should get file from path', async () => {
    const path = 'test-path';
    mockFile.createReadStream.mockReturnValue(new Readable());
    const result = await helper.getFileFromPath(path);
    expect(result).toBeInstanceOf(Readable);
  });

  it('should fail to get file from path', async () => {
    const path = 'test-path';
    mockFile.exists.mockReturnValue(false);
    const result = await helper.getFileFromPath(path);
    expect(result).toBe(false);
  });
});
