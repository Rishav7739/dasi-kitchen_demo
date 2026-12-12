# Dasi Kitchen — Food & Grocery Delivery Storefront

A responsive, token-driven, WCAG 2.2 AA accessible e-commerce storefront and multi-role operations platform for ordering food online, 12-minute express groceries, and discovering top restaurants.

## Tech Stack

- **Frontend (`frontend/`):** React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Backend (`backend/`):** Node.js, Express 5, MongoDB (`mongoose` with automatic in-memory fallback), JWT (`jsonwebtoken`), `bcryptjs`
- **Security:** `helmet`, `express-rate-limit`, strict CORS allowlist, RBAC middleware, NoSQL operator sanitization

## Project Structure

```text
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js          # Proxies /api to http://localhost:5000
│   └── src/
│       ├── index.css           # Tailwind v4 @theme tokens, dark mode, focus-visible, skip-link
│       ├── App.jsx             # Storefront hero, 2-row food carousel, filters, role routing
│       ├── data/
│       │   ├── catalog.js      # Categories, service cards, food options, restaurants, groceries
│       │   └── roles.js        # Role definitions and fallback workspace seed data
│       └── components/
│           ├── Navbar.jsx
│           ├── RestaurantCard.jsx
│           ├── RestaurantMenuDialog.jsx
│           ├── GroceryCard.jsx
│           ├── CartDialog.jsx
│           ├── AuthDialog.jsx
│           ├── RolePortal.jsx
│           └── Footer.jsx
└── backend/
    ├── .env.example
    ├── package.json
    └── src/
        ├── server.js           # Express app, rate limiting, sanitization, REST endpoints
        ├── db.js               # MongoDB connection & seeding + memory fallback
        ├── models.js           # Mongoose schemas (User, Order, Staff, Partner, SystemFlags, RevokedToken)
        ├── auth.js             # JWT sign/verify/revoke, requireAuth, requireRole
        └── data/
            ├── catalog.js
            └── roles.js
```

## Features

- **Customer Storefront:**
  - Vibrant `#ff5200` hero with dual **Delivery Location** and **Search** bar, plus 3 service cards (**Food Delivery**, **Instamart**, **Dineout**).
  - **"Order our best food options"** 2-row scrollable food carousel (`←` / `→` controls).
  - **Top Restaurants** grid with `Relevance`, `Fastest Delivery`, and `Top Rated` sorting, plus a native `<dialog>` **Menu Modal** (`RestaurantMenuDialog`).
  - **12-Minute Express Groceries** with live quantity steppers and out-of-stock states.
  - **Order Cart Drawer** (`CartDialog`) with `POST /api/orders` checkout.
- **Multi-Role Portals (`RolePortal`):**
  - **Delivery Partner:** Pick up ready orders, mark deliveries complete, and toggle online/offline availability.
  - **Staff:** Advance incoming orders (`Confirmed` → `Preparing` → `Ready for Pickup`).
  - **Admin:** Full live order oversight plus Staff shift and Delivery Partner online toggles.
  - **Super Admin:** Platform governance switches (`12-Min Express Groceries`, `Peak Surge Pricing`, `Maintenance Mode`) and `Commission %` control.
- **Dark Mode & Accessibility:**
  - Light/Dark mode toggle persisted in `localStorage` with `prefers-color-scheme` detection.
  - WCAG 2.2 AA contrast pairings, `:focus-visible` rings, skip link, semantic landmarks, `44px` touch targets, and `prefers-reduced-motion` support.

## Demo Accounts (Password: `password123`)

| Role | Email |
| :--- | :--- |
| Customer | `customer@dasi-kitchen.com` |
| Delivery Partner | `partner@dasi-kitchen.com` |
| Staff | `staff@dasi-kitchen.com` |
| Admin | `admin@dasi-kitchen.com` |
| Super Admin | `superadmin@dasi-kitchen.com` |

## Getting Started

### 1. Backend Setup

```powershell
cd backend
npm install
copy .env.example .env
# Optional: set MONGODB_URI in .env (defaults to mongodb://127.0.0.1:27017/dasi_kitchen)
npm run dev
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173/** in your browser. The backend API runs on **http://localhost:5000/** (`GET /api/health`).
