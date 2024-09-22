export const ROUTER_PATH = {
  HOME: '/',
  CREATE_CUSTOM_ART: '/edit/projectID=',
  GALLERY: '/gallery',
  CREATOR: '/edit/bg',
  ABOUT: '/about',
  CART: '/checkout',
  SAVED_CREATOR: '/edit',
  CHECKOUT: '/checkout',
  CREATE_INSPIRATION: '/superduperadmin1337/inspiration',
  FAQ: '/support',
}

const BACKEND_BASE_PATH = '/backend'

export const BACKEND_PATH = {


  // Editor urls
  SET_REMINDER: BACKEND_BASE_PATH + '/set_reminder',
  UPLOAD_IMAGE_AND_CREATE_PROJECT: BACKEND_BASE_PATH + '/upload_image',
  SAVE_USER_PROJECT_TO_FIRESTORE: BACKEND_BASE_PATH + '/update_user_project',
  UNSPLASH_SEARCH: '/unsplash_images/search/photos',
  SET_EMAIL_REMINDER: BACKEND_BASE_PATH + '/add_email_reminder',
  SHARE_PROJECT: BACKEND_BASE_PATH + "/share_project",
  GET_USER_PROJECT: BACKEND_BASE_PATH + '/get_user_project',
  RECALCULATE_STYLES: BACKEND_BASE_PATH + "/recalculate_styles",
  COMPUTATIONAL_BACKEND: "/compute/predict",
  GET_PUBLIC_BACKGROUNDS: BACKEND_BASE_PATH + '/all_backgrounds_background',
  CLONE_USER_PROJECT: BACKEND_BASE_PATH + '/clone_user_project',

  // Cart urls
  ADD_TO_CART_PRODUCT: BACKEND_BASE_PATH + '/add_to_cart',
  ADD_TO_CART_PROJECT: BACKEND_BASE_PATH + '/add_to_cart_project',
  GET_CART_ITEMS: BACKEND_BASE_PATH + '/get_cart_items',
  DELETE_CART_ITEM: BACKEND_BASE_PATH + '/delete_cart_item',
  UPDATE_ITEM_IN_CART: BACKEND_BASE_PATH + '/update_item_in_cart',

  // Order related links
  CREATE_ORDER: BACKEND_BASE_PATH + '/create_order',
  GET_KLARNA_IFRAME: BACKEND_BASE_PATH + '/get_klarna_iframe',
  GET_KLARNA_CONFIRMATION_IFRAME: BACKEND_BASE_PATH + '/get_klarna_confirmation_iframe',
  CREATE_PDF: BACKEND_BASE_PATH + '/create_pdf',

  // Other
  SEND_TEST_EMAIL: BACKEND_BASE_PATH + '/send_test_email',

  SEND_SUPPORT_EMAIL: BACKEND_BASE_PATH + '/send_support_email',
}

const ADMIN_BASE_PATH = BACKEND_BASE_PATH + '/admin'

export const ADMIN_BACKEND_PATHS = {
  HELLO_WORLD: `${ADMIN_BASE_PATH}/`,
  UPDATE_INSPIRATION: ADMIN_BASE_PATH + '/update_inspiration',
  DELETE_FINAL_INSPIRATION: ADMIN_BASE_PATH + '/delete_inspiration',
  GET_INSPIRATION_THUMBNAIL: ADMIN_BASE_PATH + '/get_inspiration_thumbnail',
  CREATE_FINAL_INSPIRATION: ADMIN_BASE_PATH + '/create_final_inspiration',
  MAKE_INSPIRATION_PUBLIC: ADMIN_BASE_PATH + '/make_inspiration_public',
  SAVE_LANDING_PAGE_DRAFT: ADMIN_BASE_PATH + '/save_landing_page_draft',
  SAVE_LANDING_PAGE_PUBLIC: ADMIN_BASE_PATH + '/save_landing_page_public',
  REMOVE_INSPIRATION_FROM_LANDING: ADMIN_BASE_PATH + '/remove_inspiration_from_landing',
  GET_INSPIRATION_PROJECT: ADMIN_BASE_PATH + '/get_user_project',
  CREATE_STYLE: ADMIN_BASE_PATH + '/create_style',
  CREATE_IMAGE_STYLE: ADMIN_BASE_PATH + '/create_image_style',
  DELETE_IMAGE_STYLE: ADMIN_BASE_PATH + '/delete_image_style',
  GET_INSPIRATION_PDF: ADMIN_BASE_PATH + '/get_inspiration_pdf',
  CREATE_STYLE_THUMBNAIL: '/compute/create_style_thumbnail',
  UPDATE_STYLE_NAME: ADMIN_BASE_PATH + '/update_style_name',
  DELETE_STYLE: ADMIN_BASE_PATH + '/delete_style',
  SEND_EMAIL: ADMIN_BASE_PATH + '/create_email',
  GET_EMAILS: ADMIN_BASE_PATH + '/get_emails',
  SAVE_GALLERY_TEMPLATE: ADMIN_BASE_PATH + '/save_gallery_template',
  MAKE_GALLERY_PUBLIC: ADMIN_BASE_PATH + '/make_gallery_public',
  CLONE_FINAL_INSPIRATION: ADMIN_BASE_PATH + '/edit_final_inspiration',
  DELETE_EMAIL: ADMIN_BASE_PATH + '/delete_email',
  RESEND_EMAIL: ADMIN_BASE_PATH + '/resend_email',
  UPLOAD_IMAGE_AND_CREATE_PROJECT: ADMIN_BASE_PATH + '/upload_image',
  RECALCULATE_INSPIRATION_STYLES: ADMIN_BASE_PATH + '/recalculate_inspiration_styles',
  UPLOAD_SVG_BACKGROUND: ADMIN_BASE_PATH + '/upload_svg_file',
  TOGGLE_PUBLIC_BACKGROUND: ADMIN_BASE_PATH + '/public_toggle_background',
  UPLOAD_INSPIRATION_HOVER_IMAGE: ADMIN_BASE_PATH + '/upload_inspiration_hover_image',
  UPLOAD_FILE: ADMIN_BASE_PATH + '/upload_file_to_bucket',
  RERUN_ORDER_FULFILLMENT: ADMIN_BASE_PATH + '/rerun_order_fulfillment',
  UPDATE_TEST_IMAGES: ADMIN_BASE_PATH + '/update_test_images',
}
