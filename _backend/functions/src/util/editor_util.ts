import { v4 as uuidv4 } from 'uuid';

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