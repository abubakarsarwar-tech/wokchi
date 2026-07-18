import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const order = db.prepare("SELECT * FROM orders WHERE id = ? OR orderNumber = ?").get(id, id) as any;

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const items = db.prepare("SELECT * FROM order_items WHERE orderId = ?").all(order.id);

    return NextResponse.json({
      ...order,
      items: items.map((item: any) => ({
        ...item,
        selectedVariants: item.selectedVariants ? JSON.parse(item.selectedVariants) : null,
        selectedModifiers: item.selectedModifiers ? JSON.parse(item.selectedModifiers) : null,
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, paymentStatus } = body;

    if (status) {
      db.prepare("UPDATE orders SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?").run(status, id);
    }
    if (paymentStatus) {
      db.prepare("UPDATE orders SET paymentStatus = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?").run(paymentStatus, id);
    }

    const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
