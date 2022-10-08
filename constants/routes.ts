export const ROUTER_PATH = {
  HOME: '/',
  GALLERY: '/gallery',
  CREATOR: '/edit/bg',
  ABOUT: '/about',
  CART: '/checkout',
  SAVED_CREATOR: '/edit',
  CHECKOUT: '/checkout',
  CREATE_INSPIRATION: "/superduperadmin1337/inspiration"
}

export const FIREBASE_PATH = {
  ADMIN_TABLES: 'admin_tables',
  DEFAULT_EDITOR_TEMPLATE_COLLECTION:
    '/templates/defaultEditorSettings/settings',
  USER_PROJECTS_COLLECTION: '/user_tables/editorSettings/userProjects',
  LOCALES_TABLE: '/locales',
  ADMIN_INSPIRATION_COLLECTION:
    '/admin_tables/inspirations/proposedInspirations',
  ADMIN_FINAL_INSPIRATIONS_COLLECTION:
    '/admin_tables/inspirations/finalInspirations',
  ADMIN_LANDING_PAGE_DRAFTS_COLLECTION:
    '/admin_tables/pages/landing_page_draft',
  ADMIN_PUBLIC_GALLERY_PAGE_DRAFT:
    '/admin_tables/pages/public_collection_draft',
  ADMIN_LANDING_PAGE_FINAL_DOCUMENT: '/templates/pages/landing_page_final',
  ADMIN_PUBLIC_COLLECTION_PAGE_FINAL_DOCUMENT:
    '/templates/pages/public_collections/final',
  ADMIN_STYLES_ALL_COLLECTION: '/admin_tables/styles/styles_all',
  ADMIN_STYLES_DRAFT_COLLECTION: '/admin_tables/styles/styles_draft',
  STYLES_PUBLISHED_COLLECTION: '/templates/styles/styles_published',
  STYLES_ALL_COLLECTION: '/admin_tables/styles/styles_all',
  PAGE_GALLERY_FINAL: "/templates/pages/public_collection",
}

const BACKEND_BASE_PATH = '/backend'

export const BACKEND_PATH = {
  HELLO_WORLD: `${BACKEND_BASE_PATH}/`,
  CREATE_PROJECT_ID: BACKEND_BASE_PATH + '/create_new_project_id',
  UPDATE_PROJECT: BACKEND_BASE_PATH + '/update_user_project',
  UPLOAD_IMAGE: BACKEND_BASE_PATH + '/upload_image',
  SET_REMINDER: BACKEND_BASE_PATH + '/set_reminder',
  GET_INSPIRATION_THUMBNAIL: BACKEND_BASE_PATH + '/get_inspiration_thumbnail',
  CREATE_CART: BACKEND_BASE_PATH + '/create_cart',
  GET_CART_ITEMS: BACKEND_BASE_PATH + '/get_cart_items',
  ADD_TO_CART: BACKEND_BASE_PATH + '/add_to_cart',
  COMPUTATIONAL_BACKEND: '/compute/predict',
  DELETE_CART_ITEM: BACKEND_BASE_PATH + '/delete_cart_item',
  DELETE_CART: BACKEND_BASE_PATH + '/delete_cart',
  SAVE_USER_PROJECT_TO_FIRESTORE: BACKEND_BASE_PATH + '/update_user_project',
  CHECKOUT: BACKEND_BASE_PATH + '/checkout',
  CREATE_ORDER: BACKEND_BASE_PATH + '/create_order',
  DELETE_USER_PROJECT_FROM_FIRESTORE: BACKEND_BASE_PATH + "/delete_project",
  UNSPLASH_SEARCH: '/unsplash_images/search/photos',
  GET_CART_PROJECT_THUMBNAIL: BACKEND_BASE_PATH + '/get_cart_project_thumbnail',
  CLONE_PROJECT_FROM_ID: BACKEND_BASE_PATH + "/clone_project_from_id",
  GET_KLARNA_IFRAME: BACKEND_BASE_PATH + "/get_klarna_iframe",
  SEND_TEST_EMAIL: BACKEND_BASE_PATH + '/send_test_email',
  CREATE_USER_PROJECT_FROM_INSPIRATION: BACKEND_BASE_PATH + '/create_user_project_from_inspiration',
  GET_CART_ITEM_PROPS: BACKEND_BASE_PATH + '/get_cart_item_props'
}

const ADMIN_BASE_PATH = BACKEND_BASE_PATH + '/admin'

export const ADMIN_BACKEND_PATH = {
  HELLO_WORLD: `${ADMIN_BASE_PATH}/`,
  CREATE_INSPIRATION_ID: ADMIN_BASE_PATH + '/create_inspiration',
  UPDATE_INSPIRATION: ADMIN_BASE_PATH + '/update_inspiration',
  DELETE_FINAL_INSPIRATION: ADMIN_BASE_PATH + '/delete_inspiration',
  GET_INSPIRATION_THUMBNAIL: ADMIN_BASE_PATH + '/get_inspiration_thumbnail',
  CREATE_FINAL_INSPIRATION: ADMIN_BASE_PATH + '/create_final_inspiration',
  MAKE_INSPIRATION_PUBLIC: ADMIN_BASE_PATH + '/make_inspiration_public',
  SAVE_LANDING_PAGE_DRAFT: ADMIN_BASE_PATH + '/save_landing_page_draft',
  SAVE_LANDING_PAGE_PUBLIC: ADMIN_BASE_PATH + '/save_landing_page_public',
  REMOVE_INSPIRATION_FROM_LANDING:
    ADMIN_BASE_PATH + '/remove_inspiration_from_landing',
  CREATE_STYLE: ADMIN_BASE_PATH + '/create_style',
  CREATE_STYLE_THUMBNAIL: '/compute/create_style_thumbnail',
  UPDATE_STYLE_NAME: ADMIN_BASE_PATH + '/update_style_name',
  DELETE_STYLE: ADMIN_BASE_PATH + '/delete_style',
  SEND_EMAIL: ADMIN_BASE_PATH + "/create_email",
  GET_EMAILS: ADMIN_BASE_PATH + "/get_emails",
  SAVE_GALLERY_TEMPLATE: ADMIN_BASE_PATH + '/save_gallery_template',
  MAKE_GALLERY_PUBLIC: ADMIN_BASE_PATH + '/make_gallery_public',
  DELETE_EMAIL: ADMIN_BASE_PATH + '/delete_email',
  RESEND_EMAIL: ADMIN_BASE_PATH + '/resend_email',
}
