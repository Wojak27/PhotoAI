// TODO: Change it for the environmental variable
export const USER_FILES_BUCKET_NAME: string = process.env.USER_FILES_BUCKET_NAME as string;
export const FIRESTORE_COLLECTION = {
  ACTIVE_CURRENCIES: {
    _: "/activeCurrencies",
  },
  SETTINGS: {
    _: "/settings",
    FREE_SHIPPING_THRESHOLD: "/settings/freeShippingThreshold",
    FREE_SHIPPING_THRESHOLD_DOC_NAME: "freeShippingThreshold",
    LANGUAGES: "/settings/languages",
  },
  TRANSLATIONS: {
    _: "/translations",
  },
  CALCULATE_STYLE: {
    _: "/calculateStyle",
  },
  DISCOUNTS: {
    _: "/discounts",
  },
  DEFAULT_EDITOR_DOCUMENT: 'bg',
  BASE_PRICES: {
    _: "/basePrices",
  },
  EXCHANGE_RATES: {
    _: "/exchangeRates",
  },
  USER_TABLES: {
    ORDERS: {
      USER_ORDERS: 'user_tables/orders/userOrders',
      ORDER_FULFILLMENT: 'user_tables/orders/order_fulfillment',
      GELATO_ORDERS: 'user_tables/orders/gelato_orders',
    },
    CART: {
      USER_CARTS: '/user_tables/cart/userCarts'
    },
    EDITOR_SETTINGS: {
      USER_PROJECTS: '/user_tables/editorSettings/userProjects'
    }
  },

  ADMIN_TABLES: {
    _: "/admin_tables",
    BACKGROUND: {
      BACKGROUNDS: '/admin_tables/background/backgrounds'
    },
    EMAIL: {
      SAVED_PROJECT_CONFIRMATION: '/admin_tables/email/saved_project_reminders',
      SEND_EMAILS: '/admin_tables/email/send_emails',
      ORDER_CONFIRMATION: '/admin_tables/email/order_confirmation',
      PROJECT_REMINDER: '/admin_tables/email/project_reminder',
      ORDER_SENT: '/admin_tables/email/order_sent',
      SUPPORT: '/admin_tables/email/support',
    },
    INSPIRATIONS: {
      STORAGE_RELATIONS: '/admin_tables/inspirations/storageRelations',
      INSPIRATION: '/admin_tables/inspirations/inspiration'
    },
    STYLES: {
      STYLES_LEGACY: '/admin_tables/styles/styles_all',
      TEST_IMAGES_DOC: '/admin_tables/styles/testImages/testImages',
      TEST_IMAGES_COLLECTION: '/admin_tables/styles/testImages',
      IMAGE_STYLE_EXAMPLE_IMAGES: '/admin_tables/styles/imageStyleExamples',
      IMAGE_STYLES: '/admin_tables/styles/imageStyles',
      IMAGE_STYLES_TO_PROCESS: '/admin_tables/styles/imageStylesToProcess',
    },
    PAGES: {
      PUBLIC_COLLECTION_DRAFT: '/admin_tables/pages/public_collection_draft',
      LANDING_PAGE_DRAFT: '/admin_tables/pages/landing_page_draft'
    },
    FILES: {
      _: "/admin_tables/other/files",
      EMAIL: "/admin_tables/other/emailFiles",
    },
    LOGS: {
      _: "/admin_tables/logs/default",
      GELATO: "/admin_tables/logs/gelato",
    }
  },
  TEMPLATES: {
    PAGES: {
      PUBLIC_COLLECTION: '/templates/pages/public_collection',
      LANDING_PAGE_FINAL: '/templates/pages/landing_page_final'
    },
    DEFAULT_EDITOR_SETTINGS: {
      SETTINGS: '/templates/defaultEditorSettings/settings'
    }
  },
  LOCALES: {
    _: '/locales'
  },
}

export const FIREBASE_STORAGE = {
  USER_PROJECTS: "userFiles/userProjects",
  ADMIN_INSPIRATIONS: "adminFiles/inspirations",
  ADMIN_STYLES: "adminFiles/styles",
  ADMIN_TEST_IMAGES: "adminFiles/testImages",
  ADMIN_STYLE_EXAMPLE_IMAGES: "adminFiles/styleExampleImages",
  ADMIN_BACKGROUNDS: "adminFiles/backgrounds",
  ADMIN_FILES: "adminFiles/other_files",
};
