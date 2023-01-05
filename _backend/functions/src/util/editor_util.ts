import { v4 as uuidv4 } from 'uuid';
import { FIRESTORE_COLLECTION } from '../constants/routes_firestore';
import { GetProjectFromID_Type } from '../constants/types';
import { DatabaseHandler } from '../misc/firebase_db';

export const Editor_CreateUserProjectID = (): string => {
    return createUserProjectID();

}


export const createUserProjectID = () => {
    const projectID = uuidv4() + "_bg"
    return projectID
}

export const createInspirationProjectID = () => {
    const projectID = uuidv4() + "_inspiration"
    return projectID
}


export async function doesUserProjectExistWithID(projectID:string){
  return await doesProjectExistWithID({ projectID, isUserProject: true })
}

export async function doesInspirationExistWithID(inspirationID: string): Promise<boolean>{
  return await doesProjectExistWithID({ projectID: inspirationID, isUserProject: false })
}

export async function doesProjectExistWithID(
  { projectID,
    isUserProject }: GetProjectFromID_Type
): Promise<boolean>{
  const url = isUserProject
    ? FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS
    : FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION

  const exists = await DatabaseHandler.doesDocumentExistInCollection(url, projectID)
  if (!exists) {
    return false
  }
  return true
}