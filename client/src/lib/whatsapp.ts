/** JameenX business number, digits only with country code. */
export const WHATSAPP_NUMBER = "917702688776";

export const whatsappLink = (
  message: string,
  number: string = WHATSAPP_NUMBER
): string => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

/** Turns the answers on an enquiry form into a WhatsApp message. */
export const enquiryMessage = (
  subject: string,
  answers: [string, string][]
): string =>
  [
    `Hello JameenX, I am sending an enquiry from your website.`,
    "",
    `*${subject}*`,
    ...answers.map(([label, value]) => `${label}: ${value}`),
  ].join("\n");
