import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const banners = db.prepare("SELECT * FROM banners WHERE isActive = 1 ORDER BY \"order\" ASC").all();
    return NextResponse.json(banners);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, subtitle, image, link, buttonText, order } = body;
    const id = "banner_" + Date.now();

    db.prepare(`
      INSERT INTO banners (id, title, subtitle, image, link, buttonText, "order", isActive)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `).run(id, title, subtitle, image, link, buttonText || "Order Now", order || 0);

    const banner = db.prepare("SELECT * FROM banners WHERE id = ?").get(id);
    return NextResponse.json(banner, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
