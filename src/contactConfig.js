import company from './data/company.json';

export const phoneUrl = 'tel:' + company.structuredPhone.replace(/[^+\d]/g, '');
const wa = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[^\d]/g, '');
export const directWhatsApp = /^[1-9]\d{7,14}$/.test(wa);
export function whatsappUrl(message) {
  return 'https://wa.me/' + (directWhatsApp ? wa : '') + '?text=' + encodeURIComponent(message);
}
export const formKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '';
