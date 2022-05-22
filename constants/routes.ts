export const ROUTER_PATH = {
  HOME: '/',
  GALLERY: '/gallery',
  CREATOR: '/edit/bg',
  ABOUT: '/about',
  CART: '/cart',
  SAVED_CREATOR: '/edit/saved',
  CHECKOUT: '/checkout',
}

export const FIREBASE_PATH = {
  ADMIN_TABLES: 'admin_tables',
  DEFAULT_EDITOR_TEMPLATE_COLLECTION:
    '/templates/defaultEditorSettings/settings',
  USER_PROJECTS_COLLECTION: '/user_tables/editorSettings/userProjects',
  LOCALES_TABLE: '/locales',
  ADMIN_COMPOSITION_COLLECTION:
    '/admin_tables/compositions/proposedCompositions',
}

const BACKEND_BASE_PATH = '/backend'

export const BACKEND_PATH = {
  HELLO_WORLD: `${BACKEND_BASE_PATH}/`,
  CREATE_PROJECT_ID: BACKEND_BASE_PATH + '/create_new_project_id',
  UPDATE_PROJECT: BACKEND_BASE_PATH + '/update_user_project',
  UPLOAD_IMAGE: BACKEND_BASE_PATH + '/upload_image',
  SET_REMINDER: BACKEND_BASE_PATH + '/set_reminder',
  GET_COMPOSITION_THUMBNAIL: BACKEND_BASE_PATH + '/get_composition_thumbnail',
  CREATE_CART: BACKEND_BASE_PATH + '/create_cart',
  GET_CART_ITEMS: BACKEND_BASE_PATH + '/get_cart_items',
  ADD_TO_CART: BACKEND_BASE_PATH + '/add_to_cart',
  COMPUTATIONAL_BACKEND: '/compute/predict',
  DELETE_CART_ITEM: BACKEND_BASE_PATH + '/delete_cart_item',
  DELETE_CART: BACKEND_BASE_PATH + '/delete_cart',
  SAVE_USER_PROJECT_TO_FIRESTORE: BACKEND_BASE_PATH + '/update_user_project',
  CHECKOUT: BACKEND_BASE_PATH + '/checkout',
  CREATE_ORDER: BACKEND_BASE_PATH + '/create_order',
}

const ADMIN_BASE_PATH = BACKEND_BASE_PATH + '/admin'

export const ADMIN_BACKEND_PATH = {
  HELLO_WORLD: `${ADMIN_BASE_PATH}/`,
  CREATE_COMPOSITION_ID: ADMIN_BASE_PATH + '/create_composition',
  UPDATE_COMPOSITION: ADMIN_BASE_PATH + '/update_composition',
  DELETE_COMPOSITION: ADMIN_BASE_PATH + '/delete_composition',
  CREATE_FINAL_COMPOSITION: ADMIN_BASE_PATH + '/create_final_composition',
  MAKE_COMPOSITION_PUBLIC: ADMIN_BASE_PATH + '/make_composition_public',
  MOVE_COMPOSITION_TO_LANDING: ADMIN_BASE_PATH + '/move_composition_to_landing',
  REMOVE_COMPOSITION_FROM_LANDING:
    ADMIN_BASE_PATH + '/remove_composition_from_landing',
  CREATE_STYLE: ADMIN_BASE_PATH + '/create_style',
  UPDATE_STYLE: ADMIN_BASE_PATH + '/update_style',
  DELETE_STYLE: ADMIN_BASE_PATH + '/delete_style',
}
