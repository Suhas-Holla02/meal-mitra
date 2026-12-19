import { en } from './en.js';
import { kn } from './kn.js';

const DICTIONARIES = { en, kn };
let currentLang = 'en';

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = DICTIONARIES[lang] ? lang : 'en';
  document.documentElement.lang = currentLang;
  applyStaticTranslations();
  return currentLang;
}

export function t(key, fallback = '') {
  const parts = String(key).split('.');
  let node = DICTIONARIES[currentLang];
  for (const part of parts) {
    if (node && Object.prototype.hasOwnProperty.call(node, part)) {
      node = node[part];
    } else {
      node = null;
      break;
    }
  }
  if (typeof node === 'string') return node;

  // Fallback to English
  let enNode = en;
  for (const part of parts) {
    if (enNode && Object.prototype.hasOwnProperty.call(enNode, part)) {
      enNode = enNode[part];
    } else {
      enNode = null;
      break;
    }
  }
  return typeof enNode === 'string' ? enNode : (fallback || key);
}

export function applyStaticTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key, el.textContent);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });
}

export const LANGUAGE_META = {
  en: { code: 'en', label: 'English', native: 'English', status: 'Complete UI dictionary' },
  kn: { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', status: 'Partial UI coverage (labels, nav, forms, statuses); user records stay in entered language' },
};
