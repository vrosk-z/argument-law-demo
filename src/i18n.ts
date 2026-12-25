import ruUi from './locales/ru/ui.json';
import enUi from './locales/en/ui.json';
import ruServices from './locales/ru/services.json';
import enServices from './locales/en/services.json';
import ruPrices from './locales/ru/prices.json';
import enPrices from './locales/en/prices.json';
import ruLawyers from './locales/ru/lawyers.json';
import enLawyers from './locales/en/lawyers.json';
import ruReviews from './locales/ru/reviews.json';
import enReviews from './locales/en/reviews.json';
import ruFaq from './locales/ru/faq.json';
import enFaq from './locales/en/faq.json';
import ruLegal from './locales/ru/legal.json';
import enLegal from './locales/en/legal.json';

export type Lang = 'ru' | 'en';
export type Theme = 'light' | 'dark';
export type ThemePref = Theme | 'auto';

export type UiDict = typeof ruUi;

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface Service {
  slug: string;
  title: string;
  shortTitle: string;
  icon: string;
  tagline: string;
  priceFrom: string;
  summary: string;
  intro: string[];
  includes: string[];
  situations: string[];
  faq: ServiceFaq[];
  lawyerSlugs: string[];
}

export interface PriceItem {
  name: string;
  price: string;
  note?: string;
}

export interface PriceGroup {
  slug: string;
  title: string;
  intro: string;
  items: PriceItem[];
}

export interface PricePackage {
  slug: string;
  name: string;
  price: string;
  priceNote: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export interface PricesData {
  packages: PricePackage[];
  groups: PriceGroup[];
}

export interface Lawyer {
  slug: string;
  name: string;
  role: string;
  status: string;
  experienceYears: number;
  rating: number;
  reviewsCount: number;
  casesCount: number;
  city: string;
  photo: string;
  online: boolean;
  specializations: string[];
  serviceSlugs: string[];
  education: string[];
  memberships: string[];
  languages: string[];
  about: string[];
  achievements: string[];
  quote: string;
}

export interface Review {
  id: number;
  author: string;
  city: string;
  date: string;
  rating: number;
  serviceSlug: string;
  serviceLabel: string;
  lawyerSlug?: string;
  text: string;
}

export interface FaqItem {
  category: string;
  q: string;
  a: string;
}

export interface FaqData {
  categories: string[];
  items: FaqItem[];
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface LegalDoc {
  title: string;
  crumb: string;
  metaDescription: string;
  updated: string;
  sections: LegalSection[];
}

export interface LegalData {
  privacy: LegalDoc;
  offer: LegalDoc;
}

export interface ClientStrings {
  openMenu: string;
  closeMenu: string;
  switchToLight: string;
  switchToDark: string;
  colorTheme: string;
  colorOrange: string;
  colorBlue: string;
  colorGreen: string;
  showPassword: string;
  hidePassword: string;
  nameMin: string;
  emailRequired: string;
  emailInvalid: string;
  phoneRequired: string;
  phoneInvalid: string;
  commentMin: string;
  messageMin: string;
  passwordRequired: string;
  passwordMin: string;
  passwordConfirmRequired: string;
  passwordsMismatch: string;
  consentRequired: string;
  consultSuccess: string;
  consultError: string;
  networkError: string;
}

const uiMap: Record<Lang, UiDict> = {
  ru: ruUi,
  en: enUi,
};

const servicesMap: Record<Lang, Service[]> = {
  ru: ruServices,
  en: enServices,
};

const pricesMap: Record<Lang, PricesData> = {
  ru: ruPrices,
  en: enPrices,
};

const lawyersMap: Record<Lang, Lawyer[]> = {
  ru: ruLawyers,
  en: enLawyers,
};

const reviewsMap: Record<Lang, Review[]> = {
  ru: ruReviews,
  en: enReviews,
};

const faqMap: Record<Lang, FaqData> = {
  ru: ruFaq,
  en: enFaq,
};

const legalMap: Record<Lang, LegalData> = {
  ru: ruLegal,
  en: enLegal,
};

export function getDict(lang: Lang): UiDict {
  return uiMap[lang];
}

export function getServices(lang: Lang): Service[] {
  return servicesMap[lang];
}

export function getService(lang: Lang, slug: string): Service | undefined {
  return servicesMap[lang].find((service) => service.slug === slug);
}

export function getPrices(lang: Lang): PricesData {
  return pricesMap[lang];
}

export function getPriceGroup(lang: Lang, slug: string): PriceGroup | undefined {
  return pricesMap[lang].groups.find((group) => group.slug === slug);
}

export function getLawyers(lang: Lang): Lawyer[] {
  return lawyersMap[lang];
}

export function getLawyer(lang: Lang, slug: string): Lawyer | undefined {
  return lawyersMap[lang].find((lawyer) => lawyer.slug === slug);
}

export function getLawyersByService(lang: Lang, serviceSlug: string): Lawyer[] {
  return lawyersMap[lang].filter((lawyer) => lawyer.serviceSlugs.includes(serviceSlug));
}

export function getReviews(lang: Lang): Review[] {
  return reviewsMap[lang];
}

export function getFaq(lang: Lang): FaqData {
  return faqMap[lang];
}

export function getLegal(lang: Lang): LegalData {
  return legalMap[lang];
}

export function tFormat(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    const value = params[key];
    return value === undefined ? `{${key}}` : String(value);
  });
}

export function formatYears(lang: Lang, years: number): string {
  if (lang === 'en') return years === 1 ? '1 year' : `${years} years`;
  const mod10 = years % 10;
  const mod100 = years % 100;
  if (mod10 === 1 && mod100 !== 11) return `${years} год`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${years} года`;
  return `${years} лет`;
}

export function formatRating(lang: Lang, rating: number): string {
  const formatted = rating.toFixed(1);
  return lang === 'ru' ? formatted.replace('.', ',') : formatted;
}

export function formatDate(lang: Lang, value: string): string {
  const date = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function getClientStrings(lang: Lang): ClientStrings {
  const d = getDict(lang);
  return {
    openMenu: d.nav.openMenu,
    closeMenu: d.nav.closeMenu,
    switchToLight: d.nav.switchToLight,
    switchToDark: d.nav.switchToDark,
    colorTheme: d.nav.colorTheme,
    colorOrange: d.nav.colorOrange,
    colorBlue: d.nav.colorBlue,
    colorGreen: d.nav.colorGreen,
    showPassword: d.common.showPassword,
    hidePassword: d.common.hidePassword,
    nameMin: d.validation.nameMin,
    emailRequired: d.validation.emailRequired,
    emailInvalid: d.validation.emailInvalid,
    phoneRequired: d.validation.phoneRequired,
    phoneInvalid: d.validation.phoneInvalid,
    commentMin: d.validation.commentMin,
    messageMin: d.validation.messageMin,
    passwordRequired: d.validation.passwordRequired,
    passwordMin: d.validation.passwordMin,
    passwordConfirmRequired: d.validation.passwordConfirmRequired,
    passwordsMismatch: d.validation.passwordsMismatch,
    consentRequired: d.validation.consentRequired,
    consultSuccess: d.validation.consultSuccess,
    consultError: d.validation.consultError,
    networkError: d.validation.networkError,
  };
}
