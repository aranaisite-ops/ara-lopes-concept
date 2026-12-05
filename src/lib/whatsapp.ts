export const WHATSAPP_NUMBER = "5531991080366";
export const INSTAGRAM_URL = "https://www.instagram.com/aralopesconcept/";

export function whatsappUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string) {
  window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
}
