import * as firebase from 'firebase-admin'
import { EDITOR_CreateProject_From_Image_And_State } from './index'

const admin = firebase.initializeApp()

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
