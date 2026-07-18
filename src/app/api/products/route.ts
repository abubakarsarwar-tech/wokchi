import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const featured = searchParams.get("featured");
    const search = searchParams.get("search");

    let query = `
      SELECT p.*, c.name as categoryName, c.slug as categorySlug 
      FROM products p
      LEFT JOIN categories c ON p.categoryId = c.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (categoryId) {
      query += " AND p.categoryId = ?";
      params.push(categoryId);
    }
    if (featured === "true") {
      query += " AND p.isFeatured = 1";
    }
    if (search) {
      query += " AND (p.name LIKE ? OR p.description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY p.createdAt DESC";

    const products = db.prepare(query).all(...params);

    // Attach variants and modifiers for each product
    const enhancedProducts = products.map((prod: any) => {
      const variants = db.prepare("SELECT * FROM product_variants WHERE productId = ?").all(prod.id);
      const modifiers = db.prepare("SELECT * FROM product_modifiers WHERE productId = ?").all(prod.id) as any[];
      
      const enhancedModifiers = modifiers.map((mod: any) => {
        const options = db.prepare("SELECT * FROM product_modifier_options WHERE modifierId = ?").all(mod.id);
        return { ...mod, options };
      });

      return {
        ...prod,
        isFeatured: Boolean(prod.isFeatured),
        isAvailable: Boolean(prod.isAvailable),
        variants,
        modifiers: enhancedModifiers,
      };
    });

    return NextResponse.json(enhancedProducts);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name, description, price, comparePrice, image, categoryId,
      isFeatured, stock, calories, preparationTime, variants, modifiers
    } = body;

    const id = "prod_" + Date.now();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString().slice(-4);

    db.prepare(`
      INSERT INTO products (id, name, slug, description, price, comparePrice, image, categoryId, isFeatured, stock, calories, preparationTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, name, slug, description, price, comparePrice || null, image, categoryId,
      isFeatured ? 1 : 0, stock || 100, calories || null, preparationTime || null
    );

    // Insert variants if any
    if (variants && Array.isArray(variants)) {
      const insertVar = db.prepare("INSERT INTO product_variants (id, productId, name, price) VALUES (?, ?, ?, ?)");
      for (const v of variants) {
        insertVar.run("var_" + Math.random().toString(36).substring(2, 9), id, v.name, v.price);
      }
    }

    // Insert modifiers if any
    if (modifiers && Array.isArray(modifiers)) {
      for (const m of modifiers) {
        const modId = "mod_" + Math.random().toString(36).substring(2, 9);
        db.prepare("INSERT INTO product_modifiers (id, productId, name, required, type) VALUES (?, ?, ?, ?, ?)").run(
          modId, id, m.name, m.required ? 1 : 0, m.type || "SINGLE"
        );
        if (m.options && Array.isArray(m.options)) {
          const insertOpt = db.prepare("INSERT INTO product_modifier_options (id, modifierId, name, price) VALUES (?, ?, ?, ?)");
          for (const opt of m.options) {
            insertOpt.run("mopt_" + Math.random().toString(36).substring(2, 9), modId, opt.name, opt.price || 0);
          }
        }
      }
    }

    const newProduct = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    return NextResponse.json(newProduct, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
