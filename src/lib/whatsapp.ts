/**
 * Pawnastaycation WhatsApp link generator utility
 */

export function normalizeWhatsAppNumber(phoneNumber?: string): string {
  const digits = (phoneNumber || '').replace(/[^0-9]/g, '');
  if (!digits) return '919322597694';
  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;
  }
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(
  phoneNumber: string,
  messageText?: string
): string {
  const normalizedPhone = normalizeWhatsAppNumber(phoneNumber);
  if (!messageText) {
    return `https://wa.me/${normalizedPhone}`;
  }
  const encodedMsg = encodeURIComponent(messageText);
  return `https://wa.me/${normalizedPhone}?text=${encodedMsg}`;
}

export function buildStayEnquiryWhatsAppMsg(
  stayName: string,
  priceAmount?: number | null,
  checkIn?: string,
  checkOut?: string,
  guests?: number
): string {
  const priceStr = priceAmount ? priceAmount.toLocaleString('en-IN') : '1,499';
  let msg = `Hello Pawnastaycation, I am interested in *${stayName}* at *₹${priceStr}/- Per Person Per Night • With Meal*.`;
  
  let nights = 1;
  if (checkIn && checkOut) {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const timeDiff = checkOutDate.getTime() - checkInDate.getTime();
    const nightCount = Math.ceil(timeDiff / (1000 * 3600 * 24));
    nights = nightCount > 0 ? nightCount : 1;
    msg += `\n📅 *Dates:* ${checkIn} to ${checkOut} (${nights} Night${nights > 1 ? 's' : ''})`;
  } else if (checkIn) {
    msg += `\n📅 *Preferred Check-in:* ${checkIn}`;
  }
  
  if (guests) {
    msg += `\n👥 *Guests:* ${guests} ${guests === 1 ? 'Person' : 'Persons'}`;
  }
  
  if (priceAmount && guests) {
    const totalQuote = priceAmount * guests * nights;
    msg += `\n💰 *Total Estimated Quote:* ₹${totalQuote.toLocaleString('en-IN')}/- with Meals`;
  }
  
  return msg;
}

export function buildPackageEnquiryWhatsAppMsg(
  packageName: string,
  checkIn?: string,
  guests?: number
): string {
  let msg = `Hello Pawnastaycation, I want to enquire about your Pawna Lake stay (${packageName}). Please share availability and booking details.`;
  if (checkIn) {
    msg += `\n📅 Preferred Check-in Date: ${checkIn}`;
  }
  if (guests) {
    msg += `\n👥 Number of Guests: ${guests}`;
  }
  return msg;
}

export function buildGeneralEnquiryWhatsAppMsg(): string {
  return `Hello Pawnastaycation, I want to enquire about your Pawna Lake stay. Please share availability and booking details.`;
}
