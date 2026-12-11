<div align="center">

# NexAura Computers — Frontend

**AI-Enhanced Computer Hardware, Custom Rigs & Peripherals E-Commerce Platform**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-nexaura--computers.vercel.app-10B981?style=for-the-badge&logo=vercel&logoColor=white)](https://nexaura-computers.vercel.app/)
[![React](https://img.shields.io/badge/React-19.2.6-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0.12-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3.1-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![React Router](https://img.shields.io/badge/React%20Router-7.18.0-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)](https://reactrouter.com/)

</div>

---

## Overview

**NexAura Computers** is a modern, full-featured computer hardware e-commerce Single-Page Application (SPA) built with **React 19**, **Vite 8**, and **Tailwind CSS v4**. Deployed on **Vercel**, it connects to a **Node.js / Express** REST API hosted on **Railway** backed by **MongoDB Atlas**, uses **Supabase Storage** for product and user media uploads, supports **Google OAuth 2.0 + JWT** authentication, and integrates **Google Gemini AI** across both the customer storefront and the admin business intelligence suite.

---

## Key Features

### Customer Experience

- **Dynamic Storefront (`/`)**: Auto-playing hero product carousel (`HeroProductSlideshow`), trending hardware showcase, category highlights, and dynamic store branding loaded via `SettingsContext`.
- **Catalog, Filtering & Search (`/products`)**: Category filter tabs and URL-synchronized search (`?q=...`) matching product name, brand, category, and model.
- **Product Overview (`/overview/:productId`)**: Multi-image interactive slideshow with hover zoom, adjacent product navigation, related products carousel, stock status, quantity controls, Add to Cart, Buy Now, and verified-buyer reviews & ratings.
- **Cart, Checkout & Order Tracking (`/cart`, `/checkout`, `/my-orders`)**: Persistent shopping cart, shipping address modal, order placement, and paginated customer order history with detailed order modals.
- **Authentication & Profile (`/login`, `/register`, `/settings`)**: Email/password JWT authentication, Google OAuth 2.0 sign-in (`@react-oauth/google`), profile & avatar updates via Supabase Storage, and a floating WhatsApp support widget (`WhatsAppWidget`).

### AI-Powered Features

- **NexBot AI Chat Assistant (`AiChatWidget`)**: Floating conversational shopping assistant (`POST /ai/chat`) with conversation history, quick-prompt chips, and clickable recommended product cards linking directly to `/overview/:productId`.
- **Product-Page Ask AI (`AskAiTrigger`)**: Context-aware, category-tailored 1-click question chips on product pages that launch NexBot pre-scoped to the currently viewed product.
- **AI Product Description Generator (`AiDescriptionButton`)**: One-click admin utility (`POST /ai/generate-description`) in the product creation flow that drafts descriptions from product name, category, brand, price, and alternate names.
- **Admin AI Sales & Inventory Analyst (`AdminAiAnalyst`)**: Executive BI tool (`POST /ai/analytics`) supporting `7d`, `30d`, and `All Time` timeframes with store health status, KPI strips, restock priorities, sales & margin insights, weekly action plans, and one-click **PDF** (`.pdf`) and **Word** (`.docx`) report exports.

### Admin Dashboard (`/admin/*`)

Protected by `AdminRoute` (client-side JWT check + server-side admin verification):

- **Analytics Overview (`/admin`, `/admin/dashboard`)**: Revenue, order count, product count, average order value, 7-day sales velocity, category distribution, order status breakdown, and recent orders.
- **Product CRUD & Media (`/admin/products`, `/admin/add-products`, `/admin/edit-products`)**: Full inventory management, `isFeatured` toggles, stock indicators, and multi-image cloud uploads via Supabase Storage.
- **Order Management (`/admin/orders`)**: Paginated order fulfillment table with order detail modals, status updates, and administrative notes.
- **User Management (`/admin/users`)**: Searchable user directory with email verification badges, Admin/Customer role toggling, and account block/unblock controls.
- **Store Configuration**: Dedicated management pages for **Categories** (`/admin/categories`), **Coupons** (`/admin/coupons`), **Banners** (`/admin/banners`), **Reviews** (`/admin/reviews`), and **Settings** (`/admin/settings`).

---

## Tech Stack

| Layer                    | Technologies & Libraries                                                                                                                  |
| :----------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**             | React (`^19.2.6`), React DOM (`^19.2.6`), React Router DOM (`^7.18.0`), Vite (`^8.0.12`)                                                  |
| **Styling & UI**         | Tailwind CSS (`^4.3.1`, `@tailwindcss/vite`), React Icons (`^5.7.0`), React Hot Toast (`^2.6.0`)                                          |
| **State & HTTP**         | React Context API (`SettingsContext`), Axios (`^1.18.1`)                                                                                  |
| **Authentication**       | Google OAuth 2.0 (`@react-oauth/google` `^0.13.5`), JWT (`localStorage`)                                                                  |
| **Media Storage**        | Supabase Storage (`@supabase/supabase-js` `^2.110.0`)                                                                                     |
| **AI & Document Export** | Google Gemini AI (via backend `/ai/*` API), `jspdf` (`^4.2.1`), `jspdf-autotable` (`^5.0.9`), `docx` (`^9.16.2`), `file-saver` (`^2.0.5`) |
| **Deployment**           | Vercel (Frontend SPA), Railway (Node.js/Express API), MongoDB Atlas (Database)                                                            |

---

## Screenshots / Preview

|           Storefront Home Page            |                        Product Overview & Ask AI                        |
| :---------------------------------------: | :---------------------------------------------------------------------: |
| ![Home Page](./screenshots/home-page.png) | ![Product Overview & Ask AI](./screenshots/product-overview-ask-ai.png) |

|           NexBot AI Chat Assistant            |                    Admin AI Analyst Dashboard                     |
| :-------------------------------------------: | :---------------------------------------------------------------: |
| ![NexBot Chat](./screenshots/nexbot-chat.png) | ![Admin AI Analyst Dashboard](./screenshots/admin-ai-analyst.png) |

---

## Project Structure

```text
src/
├── assets/                     # Static images and SVG icons
├── components/
│   ├── aiComponents/           # NexBot & AI UI (AiChatWidget, AskAiTrigger, AdminAiAnalyst, AiDescriptionButton, NexBotAvatar)
│   ├── adminRoute.jsx          # Protected route wrapper for /admin/*
│   ├── header.jsx              # Top navigation, search & user menu
│   ├── footer.jsx              # Storefront footer
│   ├── heroProductSlideshow.jsx
│   ├── productCard.jsx
│   ├── WhatsAppWidget.jsx
│   └── ...                     # Modals (order details, delete confirmation) & UI helpers
├── context/
│   └── settingsContext.jsx     # Global store profile, shipping & payment settings provider
├── pages/
│   ├── admin/                  # Admin suite pages (Dashboard, Products, Orders, Users, Categories, Coupons, Banners, Reviews, Settings)
│   ├── homePage.jsx            # Customer storefront router layout
│   ├── landingPage.jsx         # Storefront home page
│   ├── productPage.jsx         # Catalog with category filters & URL search
│   ├── productOverview.jsx     # Product details, Ask AI & verified buyer reviews
│   ├── cart.jsx                # Shopping cart
│   ├── checkout.jsx            # Checkout & order placement
│   ├── customerMyOrdersPage.jsx
│   ├── loginPage.jsx           # Email/password & Google OAuth login
│   ├── registerPage.jsx        # User registration
│   └── ...                     # Contact, Settings, Legal & Sitemap pages
├── utils/
│   ├── api.js                  # Preconfigured Axios instance (VITE_API_URL)
│   ├── cart.js                 # LocalStorage cart helpers
│   ├── exportAnalystReport.js  # PDF (jsPDF) & Word (.docx) executive report generator
│   ├── mediaUpload.js          # Supabase Storage image uploader
│   └── priceFormat.js          # Currency formatting utility
├── App.jsx                     # Root router, GoogleOAuthProvider, SettingsProvider & global widgets
└── main.jsx                    # Application entry point
```

---

## Environment Variables

Create a `.env` file in the project root (see `.env.example`).

| Variable Name  | Required | Description                                        | Example Value               |
| :------------- | :------: | :------------------------------------------------- | :-------------------------- |
| `VITE_API_URL` |   Yes    | Base URL of the NexAura Computers Express REST API | `http://localhost:3000/api` |

> **Note:** Google OAuth Client ID is configured in `src/App.jsx`, and Supabase Storage client settings are configured in `src/utils/mediaUpload.js`.

---

## Getting Started (Local Setup)

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- Running instance of the NexAura Computers backend API (local or Railway)

### Installation & Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/Amila1P/Nexaura_Computers-frontend.git
   cd nexaura-computers-frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Update `VITE_API_URL` in `.env` to point to your local or deployed backend API.

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Build & preview for production**

   ```bash
   npm run build
   npm run preview
   ```

6. **Run ESLint**
   ```bash
   npm run lint
   ```

---

## Deployment Notes

- **Vercel SPA Routing**: `vercel.json` rewrites all routes (`/(.*)`) to `/index.html` so client-side React Router paths (such as `/products`, `/overview/:productId`, and `/admin/*`) resolve cleanly on direct navigation and page refreshes.
- **Backend Connection**: Set `VITE_API_URL` in your Vercel Project Environment Variables to your production Railway Express API URL.
- **Google OAuth Dev Headers**: `vite.config.js` configures `Cross-Origin-Opener-Policy: same-origin-allow-popups` and `Cross-Origin-Embedder-Policy: credentialless` for local Google OAuth popup compatibility.

---

## Related Repository & Author

- **Backend Repository**: [NexAura Computers — Backend](https://github.com/Amila1P/NexAura_Computers-Backend.git)
- **Author**: [@Amila1P](https://github.com/Amila1P)
