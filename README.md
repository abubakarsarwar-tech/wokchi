# Wokchi - Production-Ready Restaurant Ordering Web Application

Wokchi is a full-featured, production-ready Restaurant Ordering Web Application built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Zustand**, **React Query**, **Framer Motion**, **Auth.js**, and **SQLite/MySQL**.

---

## Features

### 🍜 Customer Website
- **Sticky Header**: Centered restaurant logo, automatic GPS/Google Maps location detection, and direct WhatsApp contact button.
- **Hero Banner Slider**: Premium promotional banner slider with Framer Motion animations and featured offers.
- **Horizontal Category Slider**: Quick category filtering with images and active states.
- **Two-Column Layout**: Left-side product catalog (2 products per row with badges, calories, preparation time, pricing) and right-side modern sticky shopping cart.
- **Product Customization Modal**: Large product imagery, description, pricing, variants (sizes), modifiers (toppings, spice levels, extras), special notes, and quantity selector.
- **Complete Checkout Flow**: Customer details, order type (Delivery, Pickup, Dine-In), payment methods (Cash on Delivery, Online Payment, WhatsApp confirmation), and order success tracker.

### 🛡️ Secure Admin Dashboard
- **Protected Authentication**: Secure admin login powered by Auth.js.
- **Dashboard Analytics**: Real-time stats (Total Revenue, Total Orders, Active Products).
- **Product Management**: Add, edit, price, stock, variants, and modifiers for all menu items.
- **Category & Banner Management**: Full CMS control over categories and promotional hero banners.
- **Order Management**: View incoming customer orders and update status in real-time (`PENDING`, `PREPARING`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`).
- **Coupons Management**: Create and manage discount codes (% or fixed amount).
- **Restaurant Settings**: Manage name, tagline, phone, address, WhatsApp number, tax rate, delivery fees, and free delivery thresholds. Every piece of content on the customer website is fully manageable without code changes!

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI Library**: React 19 & Tailwind CSS v4
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query v5
- **Authentication**: Auth.js (NextAuth v5)
- **Database & Backend**: Node.js SQLite (`node:sqlite`) & REST API routes / Server Actions
- **Notifications**: Sonner

---

## Getting Started

### 1. Prerequisites
- Node.js 18+ or 22+ installed.
- npm installed.

### 2. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory:
```env
NEXTAUTH_SECRET=super-secret-wokchi-key-2026
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL=file:./dev.db
```

### 4. Database Setup & Seeding
The application initializes and seeds default restaurant settings, categories, products, variants, modifiers, banners, and coupons automatically on first launch.

### 5. Run Development Server
Start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Admin Access
- Navigate to [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Email**: `admin@wokchi.com`
- **Password**: `admin123`
