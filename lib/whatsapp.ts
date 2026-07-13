/**
 * Harisha Designers - Central WhatsApp API Engine
 * Transmits automated template-driven transactional messages via Meta Graph API
 */

interface WhatsAppPayload {
  to: string;
  templateName: string;
  languageCode?: string;
  bodyParameters?: string[];
}

export async function sendWhatsAppNotification({
  to,
  templateName,
  languageCode = "en_US",
  bodyParameters = []
}: WhatsAppPayload) {
  const token = process.env.NEXT_PUBLIC_WHATSAPP_TOKEN;
  const phoneNumberId = process.env.NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    console.error("WhatsApp Error: API credentials missing in environment variables.");
    return { success: false, error: "Credentials unconfigured" };
  }

  // Strip spaces, dashes, or plus signs to format clean numbers
  const cleanNumber = to.replace(/\D/g, "");

  const url = `https://graph.facebook.com/v25.0/${phoneNumberId}/messages`;

  // Map parameters array into Meta's strict component structure
  const components = bodyParameters.length > 0 ? [
    {
      type: "body",
      parameters: bodyParameters.map(text => ({
        type: "text",
        text: text
      }))
    }
  ] : [];

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: cleanNumber,
        type: "template",
        template: {
          name: templateName,
          language: {
            code: languageCode
          },
          components: components
        }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Meta Graph API error log:", data);
      return { success: false, error: data.error?.message || "Transmission failed" };
    }

    return { success: true, messageId: data.messages?.[0]?.id };
  } catch (error) {
    console.error("Network fault transmitting WhatsApp payload:", error);
    return { success: false, error: "Internal transmission fault" };
  }
}