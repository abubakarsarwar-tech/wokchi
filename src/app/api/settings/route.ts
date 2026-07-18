import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const settings = db.prepare("SELECT * FROM restaurant_settings LIMIT 1").get();
    return NextResponse.json(settings || {});
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const {
      name, tagline, phone, email, address, currency, currencySymbol,
      whatsappNumber, whatsappMessageTemplate, deliveryRadiusKm, deliveryFee,
      freeDeliveryThreshold, minOrderAmount, isOpen, taxRate, openingHours, logo, bannerImage
    } = body;

    db.prepare(`
      UPDATE restaurant_settings SET
        name = ?, tagline = ?, phone = ?, email = ?, address = ?, currency = ?, currencySymbol = ?,
        whatsappNumber = ?, whatsappMessageTemplate = ?, deliveryRadiusKm = ?, deliveryFee = ?,
        freeDeliveryThreshold = ?, minOrderAmount = ?, isOpen = ?, taxRate = ?, openingHours = ?,
        logo = ?, bannerImage = ?, updatedAt = CURRENT_TIMESTAMP
      WHERE id = 'settings_1'
    `).run(
      name, tagline, phone, email, address, currency, currencySymbol,
      whatsappNumber, whatsappMessageTemplate, deliveryRadiusKm, deliveryFee,
      freeDeliveryThreshold, minOrderAmount, isOpen ? 1 : 0, taxRate, openingHours,
      logo, bannerImage
    );

    const updated = db.prepare("SELECT * FROM restaurant_settings WHERE id = 'settings_1'").get();
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
