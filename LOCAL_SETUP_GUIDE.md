# Wokchi - Local Setup Guide for Visual Studio Code

This guide provides step-by-step instructions to set up, run, and test the **Wokchi Restaurant Ordering Web Application** locally on your machine using **Visual Studio Code (VS Code)**.

---

## Prerequisites

Before getting started, make sure you have the following installed on your computer:
1. **Node.js** (Version 18.x, 20.x, or 22.x LTS recommended) — [Download Node.js](https://nodejs.org/)
2. **Visual Studio Code (VS Code)** — [Download VS Code](https://code.visualstudio.com/)
3. **Git** — [Download Git](https://git-scm.com/)

---

## Step 1: Open the Project in VS Code

1. Open **Visual Studio Code**.
2. Click on **File** > **Open Folder...** (or `Ctrl+K` / `Cmd+K`, then `Ctrl+O` / `Cmd+O`).
3. Select the cloned `wokchi` folder and click **Open**.

---

## Step 2: Open the Integrated Terminal

Open the built-in terminal in VS Code by pressing `Ctrl + ~` (Windows/Linux) or `Cmd + ~` (Mac), or navigate to **Terminal** > **New Terminal** in the top menu.

---

## Step 3: Configure Environment Variables

1. In the root folder of the project, locate or create a file named `.env`.
2. Add the following environment variables:

```env
NEXTAUTH_SECRET=super-secret-wokchi-key-2026
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL=file:./dev.db
```

---

## Step 4: Install Dependencies

In the VS Code terminal, run the following command to install all required npm packages:

```bash
npm install
```

---

## Step 5: Start the Local Development Server

Once dependencies are installed, start the Next.js development server:

```bash
npm run dev
```

You should see output similar to:
```text
 ▲ Next.js 16.2.10 (Turbopack)
 - Local: http://localhost:3000
```

---

## Step 6: Access the Application

1. **Customer Website**: Open your web browser and go to [http://localhost:3000](http://localhost:3000)
   - Browse categories, explore hero banners, customize dishes with variants and modifiers, add items to the sticky shopping cart, and complete the checkout flow.
2. **Admin Dashboard**: Go to [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
   - Log in using the default credentials:
     - **Email**: `admin@wokchi.com`
     - **Password**: `admin123`

---

## Step 7: Admin Features & Configuration

From the Admin Dashboard (`/admin/settings`), you can configure:
- **Theme Colors**: Switch between Wokchi Orange, Emerald Green, Ocean Blue, Royal Purple, Rose Red, and Warm Amber.
- **Stripe Payment Gateway**: Enter your Stripe Publishable Key and Secret Key to enable online credit card payments.
- **WhatsApp Business API**: Enter your WhatsApp Phone Number ID and Access Token to send automated WhatsApp order notifications.
- **Restaurant Information & Pricing**: Update restaurant name, phone, address, tax rate, delivery fees, and free delivery thresholds.

---

## Recommended VS Code Extensions

For the best development experience in VS Code, we recommend installing:
- **ESLint** (`dbaeumer.vscode-eslint`)
- **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`)
- **Prettier - Code formatter** (`esbenp.prettier-vscode`)
- **Prisma** (`Prisma.prisma`)
