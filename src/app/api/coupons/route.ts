import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");

    if (code) {
      const coupon = db.prepare("SELECT * FROM coupons WHERE code = ? AND isActive = 1").get(code.toUpperCase()) as any;
      if (!coupon) {
        return NextResponse.json({ error: "Invalid or expired coupon code" }, { status: 404 });
      }
      return NextResponse.json(coupon);
    }

    const coupons = db.prepare("SELECT * FROM coupons ORDER BY createdAt DESC").all();
    return NextResponse.json(coupons);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, discountType, discountValue, minOrderAmount, maxDiscount, usageLimit } = body;
    const id = "coup_" + Date.now();

    db.prepare(`
      INSERT INTO coupons (id, code, discountType, discountValue, minOrderAmount, maxDiscount, usageLimit)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, code.toUpperCase(), discountType || "PERCENTAGE", discountValue, minOrderAmount || 0, maxDiscount || null, usageLimit || null);

    const coupon = db.prepare("SELECT * FROM coupons WHERE id = ?").get(id);
    return NextResponse.json(coupon, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
