<div align="center">

<img src="https://capsule-render.vercel.app/api?type=soft&color=0:050D09,50:0A3622,100:185A3B&height=180&section=header&text=HARISHA%20DESIGNERS&fontSize=36&fontColor=FAF8F5&fontAlignY=42&desc=Bespoke%20Luxury%20Atelier%20%E2%80%A2%20Full-Stack%20Commerce%20%26%20Operations%20Platform&descSize=13&descAlignY=68&animation=fadeIn" width="100%" alt="Harisha Designers Banner" />

<br />

<a href="https://www.harishadesigners.com">
  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=15&duration=2800&pause=950&color=C5A059&center=true&vCenter=true&width=780&lines=Next.js+16.2+%E2%80%A2+React+19+%E2%80%A2+TypeScript+99.1%25+%E2%80%A2+Tailwind+CSS+v4;Live+Razorpay+Payments+%E2%80%A2+Delhivery+AWB+Logistics+%E2%80%A2+Atelier+Points+Wallet;4+Integrated+Portals+%E2%80%A2+27%2B+API+Routes+%E2%80%A2+Firebase+Cloud+Functions+v2" alt="Animated Engineering Highlights" />
</a>

<br />

[![Live Atelier](https://img.shields.io/badge/Live%20Atelier-harishadesigners.com-0A3622?style=flat-square&logo=vercel&logoColor=D4AF37&labelColor=050D09)](https://www.harishadesigners.com)
[![Vercel Production](https://img.shields.io/badge/Vercel-149%20Deployments-185A3B?style=flat-square&logo=vercel&logoColor=34D399&labelColor=050D09)](https://harisha-designers.vercel.app)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.2.9-FAF8F5?style=flat-square&logo=nextdotjs&logoColor=FAF8F5&labelColor=050D09)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.2.4-61DAFB?style=flat-square&logo=react&logoColor=61DAFB&labelColor=050D09)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-99.1%25-3178C6?style=flat-square&logo=typescript&logoColor=3178C6&labelColor=050D09)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-12.15%20%2B%20Functions%20v2-D4AF37?style=flat-square&logo=firebase&logoColor=D4AF37&labelColor=050D09)](https://firebase.google.com/)

<br /><br />

<a href="https://www.harishadesigners.com">
  <img src="./assets/atelier-showcase.svg" width="100%" alt="Harisha Designers Animated Architecture & Developer Showcase" />
</a>

<br />

[Platform Overview](#platform-overview) • [Core Capabilities](#core-platform-capabilities) • [Tech Stack](#verified-tech-stack) • [System Architecture](#system-architecture--api-surface) • [Design System](#atelier-design-system) • [Local Setup](#local-development--deployment)

</div>

---

## Platform Overview

**Harisha Designers** (*The Atelier*) is a full-stack luxury Indian ethnic fashion storefront, bespoke tailoring suite, and multi-portal operations platform based in **Nellore / Martur, Andhra Pradesh**. Built on **Next.js 16.2.9 (App Router)**, **TypeScript (99.1%)**, **Firebase**, **Razorpay**, and **Delhivery**, it unifies public couture commerce, passwordless client accounts, partner collaborations, developer controls, and an isolated admin operations console—sharing live Firebase Auth and Firestore infrastructure with the companion native **Kotlin Android storefront (`com.example.harishadesigners`)**.

| Platform Surface | Production Detail |
| :--- | :--- |
| **Canonical Custom Domain** | [www.harishadesigners.com](https://www.harishadesigners.com) |
| **Vercel Production Endpoint** | [harisha-designers.vercel.app](https://harisha-designers.vercel.app) (`149` deployments • `151` commits) |
| **Integrated Portals** | Storefront & Client Portal (`/account/*`), Admin Console (`/admin/dashboard/*`), Collab Partners (`/collab/*`), Developer Portal (`/developer/*`) |
| **Backend & Automation** | `27+` Next.js API Route Handlers + Node 20 Firebase Cloud Functions v2 (`onSchedule`) |
| **SEO & Structured Data** | Dynamic `sitemap.ts`, `robots.ts`, Open Graph (`1200×630`), and dual `Organization` + `WebSite` JSON-LD |

---

## Core Platform Capabilities

### 1. Couture Storefront & Deep Department Catalog
* **6 Core Verticals:** Dedicated route trees across **Women** (Indian & Fusion, Western, Lingerie & Lounge, Special Collections), **Men** (Topwear & Tailoring, Bottomwear, Indian & Festive, Lounge & Activewear), **Kids** (Boys, Girls, Infants & Toddlers, Festive & Traditional), **Designer** (Bespoke Services, Exclusive Couture, Signature Edits, By Demographic), **Accessories**, and **Studio** (The Process, Virtual Atelier, Lookbooks, Client Care).
* **Editorial & Dynamic Discovery:** Curated seasonal collections (*Autumn/Winter '26*, *Spring/Summer '26*, *Bridal Archive*, *Handloom Edit*, *Resort Wear*), regional landing pages (`/locations/[city]`), dynamic `/shop/[department]/[subcategory]`, and `/product/[id]` views with `useProductFilters` and verified reviews.

### 2. Live Checkout, Razorpay Payments & Delhivery Logistics
* **Unified Cart & Buy-Now Pipeline:** Live GPS/IP address auto-fill, real-time **Delhivery Surface** shipping calculation (`/api/calculate-shipping` with ₹95 fallback), and **Atelier Points** wallet redemption (`1 Point = ₹1`, minimum 50 points).
* **End-to-End Fulfillment:** Prepaid **Razorpay** order verification (`/api/create-order`), automated **Delhivery AWB** generation (`/api/generate-awb`), atomic Firestore stock decrement, and live `onSnapshot` client order tracking (`/account/orders/[orderid]`) with `?track=1` deep-link modals.

### 3. Isolated Multi-Portal Operations & Bespoke ERP
* **Admin Operations Console (`/admin/dashboard/*`):** Hardened 6-digit OTP authentication (`/api/admin/send-otp`, `/api/admin/verify-otp`), full **Bespoke Tailoring Ledger** (`BespokeForm`, `BespokeMetrics`, `EarningsLedger`, `FinancialModals`, WhatsApp dispatch engine), accounting, warehouse, broadcast campaigns, live traffic stats, marquee controls, and product factory forms (`ProductFormFactory`).
* **Coupon & Loyalty Engine (`/admin/dashboard/issue-coupons`):** Transferable `HD-XXXX-XXXX` voucher minting with 1-year expiry, strict status typing (`ACTIVE`, `REDEEMED`, `REVOKED`, `EXPIRED`), WhatsApp sharing, CSV export, print view, and points-reversal deletion.
* **Collab Partner & Developer Portals:** Isolated `/collab/dashboard/*` workflows for partner inventory, orders, and bespoke tracking alongside `/developer/dashboard` system telemetry.

### 4. Unified Atelier Communications & Cloud Functions v2
* **Zero-Attachment Branded Email Engine (`lib/emailTemplate.ts`):** Consistent emerald-and-gold HTML templates for customer OTP, welcome onboarding, security login alerts, admin protocol OTP, order confirmations, 3-stage dispatch trackers, delivery receipts, returns, coupons, and wishlist alerts.
* **Automated Scheduled Intelligence (`functions/src/index.ts`):** Firebase Functions v2 (`onSchedule`) compiling A-to-Z daily bespoke production digests (client metadata, artisan assignments, measurements, design references, and itemized INR billing) directly to leadership inboxes, paired with WhatsApp Cloud API (`lib/whatsapp.ts`) and Firebase Cloud Messaging (`public/firebase-messaging-sw.js`).

---

## Verified Tech Stack

| Layer | Technology | Exact Version / Role |
| :--- | :--- | :--- |
| **Framework** | Next.js + React + React DOM | `16.2.9` (App Router) / `19.2.4` |
| **Language** | TypeScript | `^5` (`99.1%` of codebase) |
| **Styling** | Tailwind CSS + `clsx` + `tailwind-merge` | `^4` (`@tailwindcss/postcss`), `^2.1.1`, `^3.6.0` |
| **Motion & Carousel** | Framer Motion + Anime.js + Embla Carousel | `^12.40.0` / `^4.5.0` / `^8.6.0` |
| **Icons & Color Tools** | Lucide React + React Color | `^1.21.0` / `^2.19.3` |
| **Cloud & Auth** | Firebase SDK + Firebase Admin SDK | `^12.15.0` / `^13.10.0` |
| **Serverless Cron** | Firebase Cloud Functions v2 (Node 20) | `^7.0.0` (`functions/src/index.ts`) |
| **Payments & Comms** | Razorpay + Nodemailer + WhatsApp API + Delhivery | `^2.9.6` / `^9.0.4` |

---

## System Architecture & API Surface

~~~text
  Clients (Web Storefront + Kotlin Android App)       Operations (Admin / Collab / Developer)
                       │                                                  │
                       ▼                                                  ▼
         Vercel Edge (harishadesigners.com — Next.js 16.2.9 force-dynamic App Router)
         ├── Global Providers: LiveTrafficTracker • CartProvider • WishlistProvider
         ├── 27+ API Route Handlers (/api/*)
         │     ├── Auth & Security  : admin OTP/token, login-alert, email/whatsapp OTP
         │     ├── Commerce & Ship  : Razorpay create-order, Delhivery shipping & AWB
         │     └── Transactional    : Unified Atelier HTML emails, broadcasts, cron jobs
         └── Cloud Infrastructure
               ├── Firebase Auth, Firestore (Real-time onSnapshot) & FCM Push
               └── Firebase Cloud Functions v2 (Scheduled Daily Bespoke Reports)
~~~

### Repository Structure

~~~text
harisha-designers/
├── assets/
│   └── atelier-showcase.svg           # Custom animated couture SVG showcase card
├── app/
│   ├── layout.tsx / globals.css       # Root SEO JSON-LD, Context providers & design tokens
│   ├── (storefront)/                  # women/, men/, kids/, designer/, accessories/, studio/, collections/, shop/, product/
│   ├── account/                       # Client orders, live tracking, addresses, coupons, custom-designs, returns, wishlist
│   ├── admin/dashboard/               # Accounting, broadcast, collabs, bespoke ERP, coupons, live-stats, orders, products, warehouse
│   ├── collab/dashboard/              # Partner login/register, inventory, orders, bespoke studio
│   ├── developer/                     # Internal developer dashboard & auth
│   └── api/                           # 27+ REST, payment, shipping, email, WhatsApp & cron handlers
├── components/
│   ├── admin/                         # ProductFormFactory & department-specific forms
│   ├── menu-items/                    # 6 mega-menu vertical navigation modules
│   └── storefront/                    # HeroCarousel, Bestsellers, DesignerShowcase, LiveOffersBanner, TrackingNoticeModal
├── context/                           # CartContext & WishlistContext global state engines
├── lib/                               # emailTemplate.ts, firebase.ts, whatsapp.ts
├── functions/                         # Firebase Cloud Functions v2 (TypeScript / Node 20 scheduled reports)
└── public/                            # Brand logos, OG previews & firebase-messaging-sw.js
~~~

<details>
<summary><strong>Complete Next.js API Route Inventory (27 Endpoints)</strong></summary>

<br />

| Domain | Endpoints (`app/api/...`) |
| :--- | :--- |
| **Admin & Auth Security** | `/api/admin/send-otp`, `/api/admin/verify-otp`, `/api/admin/generate-token`, `/api/admin/delete-user`, `/api/auth/login-alert`, `/api/email-otp`, `/api/whatsapp-otp`, `/api/send-reset-email` |
| **Checkout & Logistics** | `/api/create-order` (Razorpay), `/api/calculate-shipping` (Delhivery), `/api/generate-awb`, `/api/shipping` |
| **Transactional Atelier Mail** | `/api/email/order-confirmation`, `/api/email/order-dispatched`, `/api/email/order-delivered`, `/api/email/return-initiated`, `/api/email/return-approved`, `/api/email/send-coupon`, `/api/email/wishlist-added`, `/api/send-welcome-email`, `/api/send-booking-email` |
| **Broadcast, Push & WhatsApp** | `/api/send-broadcast`, `/api/send-whatsapp`, `/api/test-push` |
| **Automated Cron Jobs** | `/api/cron/daily-report`, `/api/cron/reset-today-views`, `/api/cron/wishlist-reminder`, `/api/test-report` |

</details>

---

## Atelier Design System

| Token Role | Name | Hex | Application |
| :--- | :--- | :--- | :--- |
| **Primary Brand** | Atelier Emerald | `#0A3622` | Primary CTAs, active status pills, Razorpay checkout theme, accent bars |
| **Deep Forest** | Forest Ink | `#062115` / `#185A3B` | Hover depth, emerald shimmer gradients, dark luxury containers |
| **Luxury Accent** | Champagne Gold | `#D4AF37` / `#C5A059` | `--accent` CSS token, hairlines, Atelier Points icons, shimmer accents |
| **Primary Ink** | Obsidian Ink | `#0A0A0A` | `--foreground`, primary typography, permanent luxury scrollbar |
| **Canvas Surface** | Warm Ivory | `#FAF8F5` | `--background`, storefront canvas, email outer shell |
| **Elevated Surface** | Pure White & Warm Stone | `#FFFFFF` / `#DDD6CA` | Product cards, modals, fine hairline borders |

---

## Local Development & Deployment

<details>
<summary><strong>Frontend & Firebase Cloud Functions Scripts</strong></summary>

<br />

~~~bash
# 1. Install and run Next.js 16 storefront locally
npm install
npm run dev          # Starts Next.js dev server (http://localhost:3000)
npm run build        # Builds production bundle
npm run start        # Serves production build
npm run lint         # Runs ESLint (eslint-config-next 16.2.9)

# 2. Build, emulate, and deploy Firebase Cloud Functions v2 (Node 20)
cd functions
npm install
npm run build        # Compiles TypeScript (tsc) to functions/lib/
npm run serve        # Runs local Firebase Functions emulator
npm run deploy       # Deploys scheduled functions to Firebase
npm run logs         # Streams production Cloud Function logs
~~~

</details>

<details>
<summary><strong>Required Environment Variable Names (Values Excluded)</strong></summary>

<br />

~~~text
# Firebase Client (Public)
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
NEXT_PUBLIC_VAPID_KEY

# Firebase Admin (Server)
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY

# Razorpay Live Checkout
NEXT_PUBLIC_RAZORPAY_KEY_ID
RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET

# Delhivery Logistics
DELHIVERY_API_TOKEN
DELHIVERY_API_KEY
DELHIVERY_ORIGIN_PINCODE
DELHIVERY_WAREHOUSE_NAME

# SMTP, Auth & Cron Security
EMAIL_USER
EMAIL_APP_PASSWORD
EMAIL_LOGO_URL
OTP_SECRET
CRON_SECRET

# WhatsApp Cloud API & Routing Overrides
WHATSAPP_ACCESS_TOKEN
WHATSAPP_PHONE_NUMBER_ID
NEXT_PUBLIC_WHATSAPP_TOKEN
NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER_ID
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_BASE_URL
NEXT_PUBLIC_DEV_PASSWORD
~~~

</details>

---

<div align="center">

**Architected & Engineered by [Mylavaram Naga Sai](https://github.com/MylavaramNagaSai) • [mylavaramsai.me](https://www.mylavaramsai.me/)**

[Visit Live Atelier](https://www.harishadesigners.com) • [Vercel Production](https://harisha-designers.vercel.app)

</div>
