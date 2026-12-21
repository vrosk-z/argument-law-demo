export const site = {
  phone: '+7 (000) 000-00-00',
  phoneHref: 'tel:+70000000000',
  email: 'demo@argument-law.example',
  emailHref: 'mailto:demo@argument-law.example',
  supportEmail: 'support@argument-law.example',
  supportEmailHref: 'mailto:support@argument-law.example',
  postalCode: '000000',
  inn: '0000000000',
  ogrn: '0000000000000',
  foundedYear: 2008,
  stats: {
    years: 18,
    rating: 4.9,
    lawyers: 8,
  },
} as const;

export const mainNavLinks = [
  { href: '/services', key: 'services' },
  { href: '/prices', key: 'prices' },
  { href: '/lawyers', key: 'lawyers' },
  { href: '/about', key: 'about' },
  { href: '/reviews', key: 'reviews' },
  { href: '/faq', key: 'faq' },
] as const;
