import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendWhatsAppNotification } from "@/lib/whatsapp";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    let query = "SELECT * FROM orders";
    const params: any[] = [];

    if (status) {
      query += " WHERE status = ?";
      params.push(status);
    }

    query += " ORDER BY createdAt DESC";

    const orders = db.prepare(query).all(...params) as any[];

    const enhancedOrders = orders.map((order) => {
      const items = db.prepare("SELECT * FROM order_items WHERE orderId = ?").all(order.id);
      return {
        ...order,
        items: items.map((item: any) => ({
          ...item,
          selectedVariants: item.selectedVariants ? JSON.parse(item.selectedVariants) : null,
          selectedModifiers: item.selectedModifiers ? JSON.parse(item.selectedModifiers) : null,
        })),
      };
    });

    return NextResponse.json(enhancedOrders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      customerName, customerPhone, customerEmail, deliveryAddress,
      latitude, longitude, orderType, paymentMethod, notes, couponCode,
      items, subtotal, deliveryFee, discountAmount, taxAmount, total
    } = body;

    const orderId = "ord_" + Date.now();
    const orderNumber = "WOK-" + Math.floor(1000 + Math.random() * 9000);

    db.prepare(`
      INSERT INTO orders (
        id, orderNumber, customerName, customerPhone, customerEmail, deliveryAddress,
        latitude, longitude, orderType, subtotal, deliveryFee, discountAmount, taxAmount,
        total, paymentMethod, paymentStatus, notes, couponCode, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?, 'PENDING')
    `).run(
      orderId, orderNumber, customerName, customerPhone, customerEmail || null, deliveryAddress,
      latitude || null, longitude || null, orderType || "DELIVERY",
      subtotal, deliveryFee || 0, discountAmount || 0, taxAmount || 0,
      total, paymentMethod || "CASH_ON_DELIVERY", notes || null, couponCode || null
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (id, orderId, productId, productName, price, quantity, selectedVariants, selectedModifiers, totalPrice)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    if (items && Array.isArray(items)) {
      for (const item of items) {
        insertItem.run(
          "oitem_" + Math.random().toString(36).substring(2, 9),
          orderId,
          item.productId,
          item.productName,
          item.price,
          item.quantity,
          item.selectedVariants ? JSON.stringify(item.selectedVariants) : null,
          item.selectedModifiers ? JSON.stringify(item.selectedModifiers) : null,
          item.totalPrice
        );
      }
    }

    // Trigger WhatsApp notification to customer & admin
    const notificationMessage = `Hello ${customerName}, your order #${orderNumber} at Wokchi has been received successfully! Total: $${total.toFixed(2)}. We are preparing your delicious food now.`;
    await sendWhatsAppNotification(customerPhone, notificationMessage);

    const createdOrder = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
    const createdItems = db.prepare("SELECT * FROM order_items WHERE orderId = ?").all(orderId);

    return NextResponse.json({
      ...createdOrder,
      items: createdItems,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
