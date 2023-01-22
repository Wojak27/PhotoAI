// translationRunner.js
const manageTranslations = require('react-intl-translations-manager').default;
 
// es2015 import
// import manageTranslations from 'react-intl-translations-manager';
 
manageTranslations({
  messagesDirectory: 'lang',
  translationsDirectory: 'lang/translated',
  languages: ['sv','pl','de'] // any language you need
});