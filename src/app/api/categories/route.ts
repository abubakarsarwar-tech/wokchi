import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const categories = db.prepare("SELECT * FROM categories ORDER BY \"order\" ASC").all();
    // Attach product counts or products if needed
    return NextResponse.json(categories);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, slug, image, description, order } = body;
    const id = "cat_" + Date.now();

    db.prepare(`
      INSERT INTO categories (id, name, slug, image, description, "order")
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, name, slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), image, description, order || 0);

    const newCategory = db.prepare("SELECT * FROM categories WHERE id = ?").get(id);
    return NextResponse.json(newCategory, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
