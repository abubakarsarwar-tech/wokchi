import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import bcrypt from "bcryptjs";

const dbDir = path.join(process.cwd(), "prisma");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, "dev.db");
const db = new DatabaseSync(dbPath);

// Initialize Tables
function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'CUSTOMER',
      phone TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS restaurant_settings (
      id TEXT PRIMARY KEY,
      name TEXT DEFAULT 'Wokchi Restaurant',
      tagline TEXT DEFAULT 'Authentic Asian Flavors & Delicious Fast Food',
      logo TEXT DEFAULT '/logo.png',
      bannerImage TEXT DEFAULT '/hero-bg.jpg',
      phone TEXT DEFAULT '+1 (555) 987-6543',
      email TEXT DEFAULT 'order@wokchi.com',
      address TEXT DEFAULT '742 Evergreen Terrace, Springfield, OR',
      currency TEXT DEFAULT 'USD',
      currencySymbol TEXT DEFAULT '$',
      whatsappNumber TEXT DEFAULT '+15559876543',
      whatsappMessageTemplate TEXT DEFAULT 'Hello Wokchi, I would like to place an order:',
      whatsappApiEnabled INTEGER DEFAULT 0,
      whatsappAccessToken TEXT DEFAULT '',
      whatsappPhoneNumberId TEXT DEFAULT '',
      stripeEnabled INTEGER DEFAULT 0,
      stripePublicKey TEXT DEFAULT '',
      stripeSecretKey TEXT DEFAULT '',
      themeColor TEXT DEFAULT 'orange',
      deliveryRadiusKm REAL DEFAULT 20.0,
      deliveryFee REAL DEFAULT 3.99,
      freeDeliveryThreshold REAL DEFAULT 45.00,
      minOrderAmount REAL DEFAULT 12.00,
      isOpen INTEGER DEFAULT 1,
      taxRate REAL DEFAULT 8.5,
      openingHours TEXT DEFAULT 'Mon-Sun: 11:00 AM - 11:30 PM',
      googleMapsApiKey TEXT DEFAULT '',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS banners (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT,
      image TEXT NOT NULL,
      link TEXT,
      buttonText TEXT DEFAULT 'Order Now',
      "order" INTEGER DEFAULT 0,
      isActive INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      image TEXT,
      description TEXT,
      "order" INTEGER DEFAULT 0,
      isActive INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      comparePrice REAL,
      image TEXT NOT NULL,
      images TEXT,
      categoryId TEXT NOT NULL,
      isFeatured INTEGER DEFAULT 0,
      isAvailable INTEGER DEFAULT 1,
      stock INTEGER DEFAULT 100,
      calories INTEGER,
      preparationTime INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id TEXT PRIMARY KEY,
      productId TEXT NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      stock INTEGER DEFAULT 50,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS product_modifiers (
      id TEXT PRIMARY KEY,
      productId TEXT NOT NULL,
      name TEXT NOT NULL,
      required INTEGER DEFAULT 0,
      type TEXT DEFAULT 'SINGLE',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS product_modifier_options (
      id TEXT PRIMARY KEY,
      modifierId TEXT NOT NULL,
      name TEXT NOT NULL,
      price REAL DEFAULT 0.0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (modifierId) REFERENCES product_modifiers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      discountType TEXT DEFAULT 'PERCENTAGE',
      discountValue REAL NOT NULL,
      minOrderAmount REAL DEFAULT 0.0,
      maxDiscount REAL,
      usageLimit INTEGER,
      usedCount INTEGER DEFAULT 0,
      expiresAt DATETIME,
      isActive INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      orderNumber TEXT UNIQUE NOT NULL,
      userId TEXT,
      customerName TEXT NOT NULL,
      customerPhone TEXT NOT NULL,
      customerEmail TEXT,
      deliveryAddress TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      status TEXT DEFAULT 'PENDING',
      orderType TEXT DEFAULT 'DELIVERY',
      subtotal REAL NOT NULL,
      deliveryFee REAL DEFAULT 0.0,
      discountAmount REAL DEFAULT 0.0,
      taxAmount REAL DEFAULT 0.0,
      total REAL NOT NULL,
      paymentMethod TEXT DEFAULT 'CASH_ON_DELIVERY',
      paymentStatus TEXT DEFAULT 'PENDING',
      notes TEXT,
      couponCode TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL,
      productId TEXT NOT NULL,
      productName TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      selectedVariants TEXT,
      selectedModifiers TEXT,
      totalPrice REAL NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  // Ensure new columns exist in restaurant_settings if migrating existing DB
  try {
    db.exec("ALTER TABLE restaurant_settings ADD COLUMN whatsappApiEnabled INTEGER DEFAULT 0;");
  } catch (e) {}
  try {
    db.exec("ALTER TABLE restaurant_settings ADD COLUMN whatsappAccessToken TEXT DEFAULT '';");
  } catch (e) {}
  try {
    db.exec("ALTER TABLE restaurant_settings ADD COLUMN whatsappPhoneNumberId TEXT DEFAULT '';");
  } catch (e) {}
  try {
    db.exec("ALTER TABLE restaurant_settings ADD COLUMN stripeEnabled INTEGER DEFAULT 0;");
  } catch (e) {}
  try {
    db.exec("ALTER TABLE restaurant_settings ADD COLUMN stripePublicKey TEXT DEFAULT '';");
  } catch (e) {}
  try {
    db.exec("ALTER TABLE restaurant_settings ADD COLUMN stripeSecretKey TEXT DEFAULT '';");
  } catch (e) {}
  try {
    db.exec("ALTER TABLE restaurant_settings ADD COLUMN themeColor TEXT DEFAULT 'orange';");
  } catch (e) {}

  // Seed default data if empty
  const userCheck = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  if (userCheck.count === 0) {
    seedDefaultData();
  }
}

function seedDefaultData() {
  const adminId = "user_admin_1";
  const hashedPassword = bcrypt.hashSync("admin123", 10);
  db.prepare(`
    INSERT INTO users (id, name, email, password, role, phone)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(adminId, "Admin Wokchi", "admin@wokchi.com", hashedPassword, "ADMIN", "+15550001111");

  db.prepare(`
    INSERT INTO restaurant_settings (id, name, tagline, phone, email, address, currency, currencySymbol, whatsappNumber, whatsappMessageTemplate, deliveryRadiusKm, deliveryFee, freeDeliveryThreshold, minOrderAmount, isOpen, taxRate, openingHours, themeColor)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "settings_1",
    "Wokchi Restaurant",
    "Authentic Asian Flavors & Delicious Fast Food",
    "+1 (555) 987-6543",
    "order@wokchi.com",
    "742 Evergreen Terrace, Springfield, OR",
    "USD",
    "$",
    "+15559876543",
    "Hello Wokchi, I would like to place an order:",
    20.0,
    3.99,
    45.00,
    12.00,
    1,
    8.5,
    "Mon-Sun: 11:00 AM - 11:30 PM",
    "orange"
  );

  // Banners
  const banners = [
    ["banner_1", "Crispy Golden Chicken Wok Special", "Freshly prepared with authentic Szechuan spices & crunchy veggies", "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1200&q=80", "Order Now", 1],
    ["banner_2", "Combo Meal Extravaganza", "Get 20% off on all family noodle & dumpling combos today!", "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=80", "Claim Offer", 2],
    ["banner_3", "Spicy Dragon Noodles", "Tossed in fiery chili garlic sauce with tender beef slices", "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=1200&q=80", "Taste The Heat", 3]
  ];
  const insertBanner = db.prepare(`INSERT INTO banners (id, title, subtitle, image, buttonText, "order") VALUES (?, ?, ?, ?, ?, ?)`);
  for (const b of banners) {
    insertBanner.run(b[0], b[1], b[2], b[3], b[4], b[5]);
  }

  // Categories
  const catBurgers = "cat_burgers";
  const catNoodles = "cat_noodles";
  const catAppetizers = "cat_appetizers";
  const catBeverages = "cat_beverages";

  db.prepare(`INSERT INTO categories (id, name, slug, image, description, "order") VALUES (?, ?, ?, ?, ?, ?)`).run(
    catBurgers, "Burgers & Sandwiches", "burgers-sandwiches", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", "Juicy handcrafted burgers with signature sauces", 1
  );
  db.prepare(`INSERT INTO categories (id, name, slug, image, description, "order") VALUES (?, ?, ?, ?, ?, ?)`).run(
    catNoodles, "Wok & Noodles", "wok-noodles", "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80", "Flavorsome stir-fried noodles and rice dishes", 2
  );
  db.prepare(`INSERT INTO categories (id, name, slug, image, description, "order") VALUES (?, ?, ?, ?, ?, ?)`).run(
    catAppetizers, "Starters & Dumplings", "starters-dumplings", "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=600&q=80", "Crispy spring rolls, gyoza, and steamed dumplings", 3
  );
  db.prepare(`INSERT INTO categories (id, name, slug, image, description, "order") VALUES (?, ?, ?, ?, ?, ?)`).run(
    catBeverages, "Drinks & Desserts", "drinks-desserts", "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "Refreshing boba tea, juices, and sweet treats", 4
  );

  // Products
  const products = [
    ["prod_1", "Crispy Chicken Wok Burger", "crispy-chicken-wok-burger", "Crispy fried chicken breast glazed in sweet chili ginger sauce, fresh lettuce, mayo, and pickles in a toasted brioche bun.", 9.99, 12.99, "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80", catBurgers, 1, 680, 15],
    ["prod_2", "Signature Beef Chow Mein", "signature-beef-chow-mein", "Wok-tossed egg noodles with tender sliced beef, bean sprouts, scallions, and dark soy garlic glaze.", 13.50, 15.99, "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80", catNoodles, 1, 750, 18],
    ["prod_3", "Pork & Scallion Dumplings (8 pcs)", "pork-scallion-dumplings", "Handmade steamed & pan-seared dumplings served with spicy chili soy dipping sauce.", 8.99, 10.99, "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=80", catAppetizers, 1, 450, 12],
    ["prod_4", "Bangkok Spicy Shrimp Fried Rice", "bangkok-spicy-shrimp-fried-rice", "Fragrant jasmine rice wok-fried with fresh tiger prawns, eggs, peas, carrots, and Thai basil.", 14.25, 16.50, "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80", catNoodles, 1, 710, 15],
    ["prod_5", "Truffle Mushroom Cheeseburger", "truffle-mushroom-cheeseburger", "Angus beef patty with Swiss cheese, sautéed wild mushrooms, and truffle aioli.", 11.99, 14.50, "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80", catBurgers, 0, 820, 16],
    ["prod_6", "Crispy Vegetable Spring Rolls", "crispy-vegetable-spring-rolls", "Golden fried rolls stuffed with glass noodles, cabbage, and carrots, served with sweet plum sauce.", 6.50, 8.00, "https://images.unsplash.com/photo-1548592429-58d51e704047?auto=format&fit=crop&w=800&q=80", catAppetizers, 0, 320, 10],
    ["prod_7", "Brown Sugar Boba Milk Tea", "brown-sugar-boba-milk-tea", "Rich black milk tea with chewy tapioca pearls and caramelized brown sugar stripes.", 5.50, 7.00, "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80", catBeverages, 1, 350, 5],
    ["prod_8", "Matcha Green Tea Cheesecake", "matcha-green-tea-cheesecake", "Creamy Japanese cheesecake infused with premium Uji matcha powder on a graham crust.", 6.99, 8.50, "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80", catBeverages, 0, 420, 5]
  ];

  const insertProd = db.prepare(`
    INSERT INTO products (id, name, slug, description, price, comparePrice, image, categoryId, isFeatured, calories, preparationTime)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of products) {
    insertProd.run(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], p[10]);
  }

  // Variants for prod_1
  db.prepare(`INSERT INTO product_variants (id, productId, name, price) VALUES (?, ?, ?, ?)`).run("var_1", "prod_1", "Regular", 9.99);
  db.prepare(`INSERT INTO product_variants (id, productId, name, price) VALUES (?, ?, ?, ?)`).run("var_2", "prod_1", "Double Patty", 13.99);
  db.prepare(`INSERT INTO product_variants (id, productId, name, price) VALUES (?, ?, ?, ?)`).run("var_3", "prod_1", "Combo with Fries & Drink", 14.99);

  // Modifiers for prod_1
  db.prepare(`INSERT INTO product_modifiers (id, productId, name, required, type) VALUES (?, ?, ?, ?, ?)`).run("mod_1", "prod_1", "Spice Level", 1, "SINGLE");
  db.prepare(`INSERT INTO product_modifier_options (id, modifierId, name, price) VALUES (?, ?, ?, ?)`).run("mopt_1", "mod_1", "Mild", 0);
  db.prepare(`INSERT INTO product_modifier_options (id, modifierId, name, price) VALUES (?, ?, ?, ?)`).run("mopt_2", "mod_1", "Medium Spicy", 0);
  db.prepare(`INSERT INTO product_modifier_options (id, modifierId, name, price) VALUES (?, ?, ?, ?)`).run("mopt_3", "mod_1", "Extra Fire", 0.50);

  // Coupons
  db.prepare(`INSERT INTO coupons (id, code, discountType, discountValue, minOrderAmount, maxDiscount, usageLimit) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
    "coup_1", "WOKCHI15", "PERCENTAGE", 15, 20.00, 10.00, 500
  );
  db.prepare(`INSERT INTO coupons (id, code, discountType, discountValue, minOrderAmount, maxDiscount, usageLimit) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
    "coup_2", "FREESHIP", "FIXED", 3.99, 30.00, 3.99, 200
  );
  db.prepare(`INSERT INTO coupons (id, code, discountType, discountValue, minOrderAmount, maxDiscount, usageLimit) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
    "coup_3", "WELCOME5", "FIXED", 5.00, 15.00, 5.00, 1000
  );
}

initDb();

export { db };
