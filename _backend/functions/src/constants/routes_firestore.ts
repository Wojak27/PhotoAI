// TODO: Change it for the environmental variable
export const USER_FILES_BUCKET_NAME: string = "artsifai-dev.appspot.com";
export const FIRESTORE_COLLECTION = {
  USER_CART: 'user_tables/cart/userCarts',
  USER_PROJECTS: 'user_tables/editorSettings/userProjects',
  DEFAULT_EDITOR_SETTINGS_COLLECTION:
    '/templates/defaultEditorSettings/settings',
  DEFAULT_EDITOR_DOCUMENT: 'bg',
  USER_ORDERS: 'user_tables/orders/userOrders',
  ADMIN_TEMPORARY_INSPIRATION_COLLECTION:
    '/admin_tables/inspirations/proposedInspirations',
  ADMIN_FINAL_INSPIRATION_COLLECTION:
    '/admin_tables/inspirations/finalInspirations',
  PAGE_GALLERY_FINAL: '/templates/pages/public_collection',
  ADMIN_PAGE_GALLERY_DRAFT: '/admin_tables/pages/public_collection_draft',
  ADMIN_LANDING_PAGE_DRAFTS_COLLECTION:
    '/admin_tables/pages/landing_page_draft',
  ADMIN_PUBLIC_COLLECTION_PAGE_DRAFT:
    '/admin_tables/pages/public_collection_draft',
  ADMIN_LANDING_PAGE_FINAL_DOCUMENT: '/templates/pages/landing_page_final',
  ADMIN_PUBLIC_COLLECTION_PAGE_FINAL_DOCUMENT:
    '/templates/pages/public_collections/final',
  ADMIN_STYLES_ALL_COLLECTION: '/admin_tables/styles/styles_all',
  ADMIN_STYLES_DRAFT_COLLECTION: '/admin_tables/styles/styles_draft',
  STYLES_PUBLISHED_COLLECTION: '/templates/styles/styles_published',
  ADMIN_EMAILS_COLLECTION: '/admin_tables/email/send_emails',
  AMIND_EMAIL_TEMPLATES_COLLECTION: '/admin_tables/email/email_templates',
  USER_SAVED_REMIDER_PROJECTS: '/admin_tables/email/saved_project_reminders',
  ADMIN_TRANSLATIONS_COLLECTION: '/locales',
  ADMIN_TABLES: 'admin_tables',
  DEFAULT_EDITOR_TEMPLATE_COLLECTION:
    '/templates/defaultEditorSettings/settings',
  USER_PROJECTS_COLLECTION: '/user_tables/editorSettings/userProjects',
  LOCALES_TABLE: '/locales',
  ADMIN_INSPIRATION_COLLECTION:
    '/admin_tables/inspirations/proposedInspirations',
  ADMIN_FINAL_INSPIRATIONS_COLLECTION:
    '/admin_tables/inspirations/finalInspirations',
  ADMIN_PUBLIC_GALLERY_PAGE_DRAFT:
    '/admin_tables/pages/public_collection_draft',
  STYLES_ALL_COLLECTION: '/admin_tables/styles/styles_all',
}

export const FIREBASE_STORAGE = {
  USER_PROJECTS: "userFiles/userProjects",
  ADMIN_INSPIRATIONS: "adminFiles/inspirations",
  ADMIN_STYLES: "adminFiles/styles",
};
