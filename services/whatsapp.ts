import { Linking } from 'react-native';

// Pakistani local numbers are commonly saved without a country code (e.g. "0300 1234567").
// WhatsApp's wa.me links require the full international number, so a leading 0 is swapped
// for the +92 country code; numbers that already include a country code pass through as-is.
function normalizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
}

export async function sendWhatsAppReminder(phone: string, message: string): Promise<void> {
  const normalized = normalizePhoneForWhatsApp(phone);
  const url = `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
  await Linking.openURL(url);
}
