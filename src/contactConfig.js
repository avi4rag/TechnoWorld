import company from './data/company.json';

export const salesPhone = company.structuredPhone.replace(/^(\+\d+)-(\d{5})(\d{5})$/, '$1 $2 $3');
export const phoneUrl = 'tel:' + company.structuredPhone.replace(/[^+\d]/g, '');
// Corporate Office entry in analysis/pages/enquiry.md and sign photo e9f51b19a0006ced.
export const salesEmail = company.email;
export const formKey = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim();

// The published sales line is for calls. Configure WhatsApp separately after verification.
const number = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');
export const directWhatsApp = /^[1-9]\d{7,14}$/.test(number);

export function whatsappUrl(message) {
  return directWhatsApp ? 'https://wa.me/' + number + '?text=' + encodeURIComponent(message) : null;
}