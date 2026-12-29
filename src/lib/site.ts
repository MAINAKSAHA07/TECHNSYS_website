// Company details and navigation. Change them here and every page updates.

/** Set SITE_LIVE=true only on the real launch build. Until then the site is
 *  hidden from search engines, sends no analytics and its forms send nothing. */
export const LIVE = process.env.SITE_LIVE === 'true';

export const site = {
  name: 'Technsys (Engineering Products)',
  email: 'sales@technsys.com',
  phones: ['+91 98331 51533'],
  addressShort: 'G6/111 Bhiwandi - 421302 Maharashtra',
  addressFooter: 'G6/111, Bhumi World, Pimplas Village, Bhiwandi',
  address: 'G6/111, Bhumi world industrial park, Pimplas, Bhiwandi, Maharashtra 421302',
  map: 'https://maps.app.goo.gl/JvUVVmnmixPmNRZa9',
  directions: 'https://maps.app.goo.gl/eHaZZVefQZRYm6ei6',
  whatsapp: 'https://api.whatsapp.com/send?phone=919833151533&text=Hi',
  analyticsId: 'G-M09YTE9Y5P',
  since: 2015,
};

export const tel = (phone: string) => 'tel:' + phone.replace(/\s/g, '');

/** Only profiles confirmed as belonging to Technsys. Add Facebook, X and Instagram here. */
export const social: { icon: string; label: string; href: string }[] = [
  { icon: 'linkedin', label: 'LinkedIn', href: 'https://in.linkedin.com/company/technsys' },
  { icon: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@technsys' },
];

export const interests = [
  'Personnel Hygiene Equipment',
  'Cleaning in Place (CIP) Systems',
  'Open Plant Cleaning (Cop) Systems',
  'High Pressure Washer',
  'Fogging System',
  'Chemical Dosing Systems',
];

type Link = { text: string; href: string; children?: Link[] };

export const products: Link[] = [
  { text: 'Personnel Hygiene Equipment', href: '/personnel-hygiene-equipment/', children: [
    { text: 'Hand Wash Station With Auto Tap/knee/pedal/manual', href: '/hand-wash-station-with-auto-tap-knee-pedal-manual/' },
    { text: 'Hand Disinfection Station', href: '/hand-disinfection-station/' },
    { text: 'Turnstile', href: '/turnstile/' },
    { text: 'Hand Disinfection Station With Turnstile', href: '/hand-disinfection-station-with-turnstile/' },
    { text: 'Shoe Cleaning Machine', href: '/shoe-cleaning-machine/' },
    { text: 'Shoe Cleaning Machine With Turnstile', href: '/shoe-cleaning-machine-with-turnstile/' },
    { text: 'Hygiene Station', href: '/hygiene-station/' },
  ] },
  { text: 'Cleaning in Place (CIP) Systems', href: '/cleaning-in-place-cip-systems/', children: [
    { text: 'Trolley Mounted CIP Station', href: '/trolley-mounted-cip-station/' },
    { text: 'Fixed CIP Station Skid', href: '/fixed-cip-station-skid/' },
  ] },
  { text: 'Open Plant Cleaning (Cop) Systems', href: '/open-plant-cleaning-cop-systems/', children: [
    { text: 'Trolley Mounted Pneumatic Foam Cleaning Machine', href: '/trolley-mounted-pneumatic-foam-cleaning-machine/' },
    { text: 'Portable Foaming Machine – Foam NX', href: '/portable-foaming-machine-foam-nx/' },
    { text: 'Centralized COP System', href: '/centralized-cop-system/' },
    { text: 'De-centralized COP System', href: '/de-centralized-cop-system/' },
    { text: 'Auto COP System', href: '/auto-cop-system/' },
    { text: 'Drum Washer', href: '/drum-washer/' },
  ] },
  { text: 'High Pressure Washer', href: '/high-pressure-washer/', children: [
    { text: 'High Pressure Jet Washer', href: '/high-pressure-jet-washer/' },
    { text: 'Centralized High Pressure Washing System', href: '/centralized-high-pressure-washing-system/' },
    { text: 'Tube Cleaning HP Machine', href: '/tube-cleaning-hp-machine-2/' },
  ] },
  { text: 'Fogging System', href: '/fogging-system/', children: [
    { text: 'Trolley Mounted Pneumatic Fogging Machine', href: '/trolley-mounted-pneumatic-fogging-machine/' },
    { text: 'Centralized Fogging System', href: '/centralized-fogging-system/' },
    { text: 'Electric ULV Fogger', href: '/electric-ulv-fogger/' },
    { text: '360 Deg Rotary Table For Fogging Machine', href: '/360-deg-rotary-table-for-fogging-machine/' },
    { text: 'Misting System', href: '/misting-system/' },
  ] },
  { text: 'Chemical Dosing Systems', href: '/chemical-dosing-systems/', children: [
    { text: 'Chemical Dosing Skid', href: '/chemical-dosing-skid/' },
    { text: 'Centralized Chemical Dosing System', href: '/centralized-chemical-dosing-system/' },
    { text: 'Caustic Dosing System', href: '/caustic-dosing-system/' },
    { text: 'Chemical Dosing Tanks', href: '/chemical-dosing-tanks/' },
    { text: 'Proportionate Online Dilutor', href: '/proportionate-online-dilutor/' },
    { text: 'Chemical Dosing Pumps', href: '/chemical-dosing-pumps/' },
  ] },
];

export const nav: Link[] = [
  { text: 'Home', href: '/' },
  { text: 'About Us', href: '/about-us/' },
  { text: 'Products', href: '/products/', children: products },
  { text: 'Video', href: '/video/' },
  { text: 'Contact Us', href: '/contact-us/' },
];

/** Every language offered by the GTranslate menu on the original site. */
export const languages = 'af sq am ar hy az eu be bn bs bg ca ceb ny zh-CN zh-TW co hr cs da nl en eo et tl fi fr fy gl ka de el gu ht ha haw iw hi hmn hu is ig id ga it ja jw kn kk km ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn my ne no ps fa pl pt pa ro ru sm gd sr st sn sd si sk sl so es su sw sv tg ta te th tr uk ur uz vi cy xh yi yo zu'.split(' ');
