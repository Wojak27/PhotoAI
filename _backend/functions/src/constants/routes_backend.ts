export const ADMIN_BASE_PATH = '/admin'
export const ADMIN_BACKEND_PATHS = {
  HELLO_WORLD: ADMIN_BASE_PATH + '/',
  CREATE_FINAL_INSPIRATION: ADMIN_BASE_PATH + '/create_final_inspiration',
  GET_INSPIRATION_THUMBNAIL: ADMIN_BASE_PATH + '/get_inspiration_thumbnail',
  UPDATE_INSPIRATION: ADMIN_BASE_PATH + '/update_inspiration',
  DELETE_FINAL_INSPIRATION: ADMIN_BASE_PATH + '/delete_inspiration',
  MAKE_INSPIRATION_PUBLIC: ADMIN_BASE_PATH + '/make_inspiration_public',
  SAVE_LANDING_PAGE_DRAFT: ADMIN_BASE_PATH + '/save_landing_page_draft',
  REMOVE_INSPIRATION_FROM_LANDING:
    ADMIN_BASE_PATH + '/remove_inspiration_from_landing',
  CREATE_STYLE: ADMIN_BASE_PATH + '/create_style',
  CREATE_IMAGE_STYLE: ADMIN_BASE_PATH + '/create_image_style',
  DELETE_IMAGE_STYLE: ADMIN_BASE_PATH + '/delete_image_style',
  DELETE_STYLE: ADMIN_BASE_PATH + '/delete_style',
  SEND_EMAIL: ADMIN_BASE_PATH + '/create_email',
  GET_EMAILS: ADMIN_BASE_PATH + '/get_emails',
  SAVE_GALLERY_TEMPLATE: ADMIN_BASE_PATH + '/save_gallery_template',
  MAKE_GALLERY_PUBLIC: ADMIN_BASE_PATH + '/make_gallery_public',
  SAVE_LANDING_PAGE_PUBLIC: ADMIN_BASE_PATH + '/save_landing_page_public',
  DELETE_EMAIL: ADMIN_BASE_PATH + '/delete_email',
  RESEND_EMAIL: ADMIN_BASE_PATH + '/resend_email',
  CLONE_FINAL_INSPIRATION: ADMIN_BASE_PATH + '/edit_final_inspiration',
  SAVE_FROM_EXISTING_INSPIRATION:
    ADMIN_BASE_PATH + '/save_from_existing_inspiration',
  ADD_TRANSLATION: ADMIN_BASE_PATH + '/add_translation',
  GET_INSPIRATION_PDF: ADMIN_BASE_PATH + '/get_inspiration_pdf',
  UPLOAD_IMAGE_AND_CREATE_PROJECT: ADMIN_BASE_PATH + '/upload_image',
  RECALCULATE_INSPIRATION_STYLES: ADMIN_BASE_PATH + '/recalculate_inspiration_styles',
  GET_INSPIRATION_PROJECT: ADMIN_BASE_PATH + '/get_user_project',
  UPLOAD_SVG_BACKGROUND: ADMIN_BASE_PATH + '/upload_svg_file',
  TOGGLE_PUBLIC_BACKGROUND: ADMIN_BASE_PATH + '/public_toggle_background',
  UPLOAD_FILE: ADMIN_BASE_PATH + '/upload_file_to_bucket',
  UPLOAD_INSPIRATION_HOVER_IMAGE: ADMIN_BASE_PATH + '/upload_inspiration_hover_image',
  RERUN_ORDER_FULFILLMENT: ADMIN_BASE_PATH + '/rerun_order_fulfillment',
  UPDATE_TEST_IMAGES: ADMIN_BASE_PATH + '/update_test_images',
}

export const BACKEND_PATH = {

  HELLO_WORLD: '/hello-world',

  // Editor urls
  SET_EMAIL_REMINDER: '/add_email_reminder',
  SAVE_USER_PROJECT_TO_FIRESTORE: '/update_user_project',
  UNSPLASH_SEARCH: '/unsplash_images/search/photos',
  UPLOAD_IMAGE_AND_CREATE_PROJECT: '/upload_image',
  CREATE_USER_PROJECT_FROM_INSPIRATION: '/add_email_reminder',
  GET_USER_PROJECT: '/get_user_project',
  RECALCULATE_STYLES: "/recalculate_styles",
  SHARE_PROJECT: "/share_project",
  GET_PUBLIC_BACKGROUNDS: '/all_backgrounds_background',
  CLONE_USER_PROJECT: '/clone_user_project',

  // Cart urls
  ADD_TO_CART_PRODUCT: '/add_to_cart',
  ADD_TO_CART_PROJECT: '/add_to_cart_project',
  GET_CART_ITEMS: '/get_cart_items',
  DELETE_CART_ITEM: '/delete_cart_item',
  UPDATE_ITEM_IN_CART: '/update_item_in_cart',

  // Order related links
  CREATE_ORDER: '/create_order',
  GET_KLARNA_IFRAME: '/get_klarna_iframe',
  GET_KLARNA_CONFIRMATION_IFRAME: '/get_klarna_confirmation_iframe',
  KLARNA_PUSH_URL: '/order_confirmation',
  KLARNA_VALIDATION_URL: '/order_validation',
  KLARNA_NOTIFICATION_URL: '/order_notification',
  CREATE_PDF: '/create_pdf',
  GELATO_ORDER_UPDATES: '/gelato_order_updates',

  // Support urls
  SEND_SUPPORT_EMAIL: '/send_support_email',
}

// const DEBUG_PREFIX = "/debug"
const DEBUG_PREFIX = ""

export const DEBUG_PATHS = {
  START_ORDER_FULLFILLMENT_PROCEDURE: DEBUG_PREFIX + "/fullfill_order",
  TEST_PDF_CREATION: DEBUG_PREFIX + "/test_pdf_creation",
  TEST_ORDER_CONFIRMATION_EMAIL: DEBUG_PREFIX + "/test_order_confirmation_email",
  TEST_IMAGE_STYLE_EXAMPLE_GENERATION: DEBUG_PREFIX + "/test_image_style_example_generation",
  TEST_RECOMPUTE_STYLE_FOR_PROJECT: DEBUG_PREFIX + "/test_recompute_style_for_project",
  TEST_PROCESS_INSPIRATION_PROJECT: DEBUG_PREFIX + "/test_process_inspiration_project",
}
