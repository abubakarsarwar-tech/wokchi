import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const product = db.prepare("SELECT * FROM products WHERE id = ? OR slug = ?").get(id, id) as any;

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const variants = db.prepare("SELECT * FROM product_variants WHERE productId = ?").all(product.id);
    const modifiers = db.prepare("SELECT * FROM product_modifiers WHERE productId = ?").all(product.id) as any[];
    const enhancedModifiers = modifiers.map((mod: any) => {
      const options = db.prepare("SELECT * FROM product_modifier_options WHERE modifierId = ?").all(mod.id);
      return { ...mod, options };
    });

    return NextResponse.json({
      ...product,
      isFeatured: Boolean(product.isFeatured),
      isAvailable: Boolean(product.isAvailable),
      variants,
      modifiers: enhancedModifiers,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      name, description, price, comparePrice, image, categoryId,
      isFeatured, isAvailable, stock, calories, preparationTime
    } = body;

    db.prepare(`
      UPDATE products SET
        name = ?, description = ?, price = ?, comparePrice = ?, image = ?,
        categoryId = ?, isFeatured = ?, isAvailable = ?, stock = ?,
        calories = ?, preparationTime = ?, updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name, description, price, comparePrice || null, image, categoryId,
      isFeatured ? 1 : 0, isAvailable ? 1 : 0, stock, calories || null, preparationTime || null, id
    );

    const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    db.prepare("DELETE FROM products WHERE id = ?").run(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
