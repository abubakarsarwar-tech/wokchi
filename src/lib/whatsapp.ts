import { db } from "@/lib/db";

export async function sendWhatsAppNotification(customerPhone: string, message: string) {
  try {
    const settings = db.prepare("SELECT * FROM restaurant_settings LIMIT 1").get() as any;
    if (!settings || !settings.whatsappApiEnabled || !settings.whatsappAccessToken || !settings.whatsappPhoneNumberId) {
      return { success: false, reason: "WhatsApp Business API not configured or disabled" };
    }

    // Format phone number (remove non-digits)
    const formattedPhone = customerPhone.replace(/[^0-9]/g, "");

    const url = `https://graph.facebook.com/v18.0/${settings.whatsappPhoneNumberId}/messages`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${settings.whatsappAccessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: formattedPhone,
        type: "text",
        text: {
          body: message,
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("WhatsApp Business API error:", data);
      return { success: false, error: data };
    }

    return { success: true, data };
  } catch (error: any) {
    console.error("Failed to send WhatsApp notification:", error);
    return { success: false, error: error.message };
  }
}
