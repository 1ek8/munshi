export function isWhatsAppConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID,
  );
}

export function waLink(phone: string, body: string): string {
  const digits = phone.replace(/\D/g, "");
  const suffix = digits ? `/${digits}` : "/";
  return `https://wa.me${suffix}?text=${encodeURIComponent(body)}`;
}

export async function sendWhatsApp(
  phone: string,
  body: string,
): Promise<{ sent: boolean; link: string; error?: string }> {
  const link = waLink(phone, body);

  if (!isWhatsAppConfigured()) {
    return { sent: false, link, error: "not_configured" };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phone.replace(/\D/g, ""),
          type: "text",
          text: { body },
        }),
      },
    );
    if (!response.ok) {
      return {
        sent: false,
        link,
        error: `WhatsApp API ${response.status}`,
      };
    }
    return { sent: true, link };
  } catch (error) {
    return {
      sent: false,
      link,
      error: error instanceof Error ? error.message : "WhatsApp failed",
    };
  }
}
