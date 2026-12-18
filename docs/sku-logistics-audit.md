# Aurelia Technical Audit: SKU / Variant / Inventory & Shiprocket Logistics Readiness

**Audit Mode:** Read-only code inspection (`src/`, `drizzle/`, `drizzle.config.ts`).

---

## 1. Current Schema Inventory

Defined in `src/db/schema.ts` and configured in `drizzle.config.ts` (`out: './drizzle'`, `schema: './src/db/schema.ts'`, `dialect: 'postgresql'`).

### `products` (`products` in `src/db/schema.ts`)
| Column (SQL) | Drizzle Symbol | Type | Nullable | Default | Constraints / Indexes / Notes |
| --- | --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | No | `defaultRandom()` | Primary key |
| `slug` | `slug` | `text` | No | — | `UNIQUE` (`products.slug`) |
| `title` | `title` | `text` | No | — | — |
| `description` | `description` | `text` | No | — | — |
| `category` | `category` | `text` | No | — | Indexed with `is_active` via `products_category_active_idx` |
| `metal_type` | `metalType` | `text` | No | — | — |
| `care_instructions` | `careInstructions` | `text` | Yes | `null` | — |
| `images` | `images` | `jsonb` (`string[]`) | No | `[]` | — |
| `is_active` | `isActive` | `boolean` | No | `true` | Indexed with `category` via `products_category_active_idx` |
| `created_at` | `createdAt` | `timestamp` (no tz) | No | `now()` | — |
| `updated_at` | `updatedAt` | `timestamp` (no tz) | No | `now()` | — |

- **RLS:** `.enableRLS()` enabled in `src/db/schema.ts`.
- **Logistics columns (`weight_grams`, `length_cm`, `breadth_cm`, `height_cm`, `hsn_code`):** `NOT FOUND`.

### `product_variants` (`productVariants` in `src/db/schema.ts`)
| Column (SQL) | Drizzle Symbol | Type | Nullable | Default | Constraints / Indexes / Notes |
| --- | --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | No | `defaultRandom()` | Primary key |
| `product_id` | `productId` | `uuid` | No | — | FK → `products.id` (`onDelete: 'cascade'`), index `product_variants_product_id_idx` |
| `sku` | `sku` | `text` | No | — | `UNIQUE` (`productVariants.sku`) |
| `size` | `size` | `text` | Yes | `null` | Overloaded for ring size (`'6'`, `'7'`, `'8'`), chain length (`'16 in'`, `'18 in'`), bracelet size (`'S/M'`, `'M/L'`), or `null` (earrings) |
| `finish` | `finish` | `text` | No | — | Stores full metal finish string (e.g., `'18K Gold Plated'`, `'Rose Gold Vermeil'`, `'925 Sterling Silver'`) |
| `price_in_paise` | `priceInPaise` | `integer` | No | — | Absolute variant price in paise (not a delta) |
| `stock_count` | `stockCount` | `integer` | No | `0` | Only inventory quantity column |
| `created_at` | `createdAt` | `timestamp` (no tz) | No | `now()` | `updated_at` column: `NOT FOUND` |

- **RLS:** `.enableRLS()` enabled in `src/db/schema.ts`.
- **Inventory & Variant columns missing (`NOT FOUND`):** `reserved_stock`, `low_stock_threshold`, `is_active` (variant-level), `weight_grams`, `length_cm`, `breadth_cm`, `height_cm`, `hsn_code`.
- **SKU naming convention drift:**
  - `src/db/seed.ts` (`SEED_CATALOG`): `AUR-<CAT>-<PROD>-<FINISH>-<SIZE>` (e.g., `AUR-RNG-SOL-18KG-S6`, `AUR-NCK-ALY-18KG-16`, `AUR-EAR-VER-18KG-OS`, `AUR-BRC-ZAR-18KG-SM`).
  - `src/app/admin/products/actions.ts` (`buildPrimarySku`): `AUR-<SLUG_ALNUM_8>-<RANDOM_4HEX>` (e.g., `AUR-SOLISSIG-1A2B`).

### `orders` (`orders` in `src/db/schema.ts`)
| Column (SQL) | Drizzle Symbol | Type | Nullable | Default | Constraints / Indexes / Notes |
| --- | --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | No | `defaultRandom()` | Primary key |
| `user_id` | `userId` | `text` | Yes | `null` | Clerk user ID; indexed via `orders_user_id_idx`; no FK to `users.clerk_id` |
| `customer_email` | `customerEmail` | `text` | No | — | — |
| `customer_phone` | `customerPhone` | `text` | No | — | Column is `customer_phone` (`phone` `NOT FOUND`) |
| `shipping_address` | `shippingAddress` | `jsonb` (`ShippingAddress`) | No | — | Typed as `{ fullName, line1, line2?, city, state, pincode, country }`; `pincode` is inside JSONB, not a top-level column |
| `razorpay_order_id` | `razorpayOrderId` | `text` | No | — | `UNIQUE`; prototype orders store `proto_<uuid>` |
| `razorpay_payment_id` | `razorpayPaymentId` | `text` | Yes | `null` | Populated on payment finalization |
| `total_in_paise` | `totalInPaise` | `integer` | No | — | — |
| `status` | `status` | `order_status` (`orderStatusEnum`) | No | `'PENDING'` | Enum: `'PENDING' \| 'PAID' \| 'SHIPPED' \| 'DELIVERED' \| 'FAILED' \| 'REFUNDED'` |
| `created_at` | `createdAt` | `timestamp` (no tz) | No | `now()` | — |
| `updated_at` | `updatedAt` | `timestamp` (no tz) | No | `now()` | — |

- **RLS:** `.enableRLS()` enabled in `src/db/schema.ts`.
- **Logistics columns missing (`NOT FOUND`):** `courier_name`, `awb_code`, `tracking_url`, `tracking_note`, `shipment_status`, `shipped_at`, `delivered_at`, `shiprocket_order_id`, `shiprocket_shipment_id`, `payment_method`.

### `order_items` (`orderItems` in `src/db/schema.ts`)
| Column (SQL) | Drizzle Symbol | Type | Nullable | Default | Constraints / Indexes / Notes |
| --- | --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | No | `defaultRandom()` | Primary key |
| `order_id` | `orderId` | `uuid` | No | — | FK → `orders.id` (`onDelete: 'cascade'`), index `order_items_order_id_idx` |
| `variant_id` | `variantId` | `uuid` | Yes | `null` | FK → `product_variants.id` (`onDelete: 'set null'`), index `order_items_variant_id_idx` |
| `product_title_snapshot` | `productTitleSnapshot` | `text` | No | — | — |
| `variant_specs_snapshot` | `variantSpecsSnapshot` | `text` | No | — | Format: `` `${finish} · Size ${size}` `` or `finish` |
| `unit_price_in_paise` | `unitPriceInPaise` | `integer` | No | — | — |
| `quantity` | `quantity` | `integer` | No | — | — |

- **RLS:** `.enableRLS()` enabled in `src/db/schema.ts`.
- **SKU & Logistics snapshot columns missing (`NOT FOUND`):** `sku_snapshot` (so if a variant is deleted, `variant_id` becomes `NULL` and the SKU is permanently lost), `weight_grams_snapshot`.

### `webhook_events` (`webhookEvents` in `src/db/schema.ts`)
| Column (SQL) | Drizzle Symbol | Type | Nullable | Default | Constraints / Indexes / Notes |
| --- | --- | --- | --- | --- | --- |
| `event_id` | `eventId` | `text` | No | — | Primary key; used for Razorpay webhook idempotency |
| `event_type` | `eventType` | `text` | No | — | — |
| `processed_at` | `processedAt` | `timestamp` (no tz) | No | `now()` | — |

- **RLS:** `.enableRLS()` enabled in `src/db/schema.ts`.

### `users` (`users` in `src/db/schema.ts`)
| Column (SQL) | Drizzle Symbol | Type | Nullable | Default | Constraints / Indexes / Notes |
| --- | --- | --- | --- | --- | --- |
| `id` | `id` | `serial` | No | auto | Primary key |
| `clerk_id` | `clerkId` | `text` | No | — | `UNIQUE` (`users_clerk_id_unique`) |
| `email`, `first_name`, `last_name`, `image_url` | `email`, `firstName`, `lastName`, `imageUrl` | `text` | Yes | `null` | Synced via `src/app/api/webhooks/clerk/route.ts` |
| `created_at`, `updated_at` | `createdAt`, `updatedAt` | `timestamptz` | No | `now()` | Uses `{ withTimezone: true }` unlike other tables |

### Migration & Seed Drift Notes
1. **Severe Schema-to-Migration Drift:** `drizzle/0000_productive_vapor.sql`, `drizzle/meta/0000_snapshot.json`, and `drizzle/meta/_journal.json` contain **only** the `users` table (without RLS: `"isRLSEnabled": false` in `0000_snapshot.json`). The `order_status` enum, `products`, `product_variants`, `orders`, `order_items`, `webhook_events`, all foreign keys/indexes, and `ENABLE ROW LEVEL SECURITY` statements are **completely absent** from `drizzle/`. Running `drizzle-kit migrate` against a fresh DB will fail to create the catalog or order tables.
2. **Timestamp Consistency Drift:** `users` uses `timestamp(..., { withTimezone: true })`, whereas `products`, `product_variants`, `orders`, and `webhook_events` omit `{ withTimezone: true }`.
3. **Seed Idempotency Drift (`src/db/seed.ts`):** `seed()` seeds 9 products and 23 `product_variants` (including 3 out-of-stock test variants with `stockCount: 0`: `AUR-RNG-SOL-18KG-S8`, `AUR-NCK-ALY-SS-16`, `AUR-EAR-VER-RGV-OS`). On conflict, it updates `products.images` and `products.updatedAt`, but skips `product_variants` (`onConflictDoNothing` on `sku`), so seed price/stock edits do not propagate to existing rows.

---

## 2. SKU & Stock Flow Map

### Step 1: Storefront & PDP (`/shop`, `/products/[slug]`, Home, Stack)
- **Category routes:** `/collections/[category]` is `NOT FOUND`. Category browsing runs through `/shop?category=...` (`src/app/shop/page.tsx`, `src/components/store/catalog-filters.tsx`).
- **Queries (`src/lib/queries/products.ts`):**
  - `getCatalogProducts` and `getFeaturedProducts` fetch `products` (`isActive = true`) with all `variants` and compute `enrichProduct`: `startingPriceInPaise = Math.min(...prices)` and `inStock = product.variants.some((v) => v.stockCount > 0)`.
  - `getProductBySlug` fetches `variants` ordered by `asc(productVariants.createdAt)`.
- **Breakage — No Variant/SKU Selector on PDP (`src/app/products/[slug]/page.tsx`):**
  - Lines 57–62 hardcode `const defaultVariant = product.variants[0]` and `const variantId = defaultVariant?.id ?? product.id`.
  - Lines 122–132 render `product.metalType` as a single static pill. Customers **cannot** select ring size (`6`/`7`/`8`), chain length (`16 in`/`18 in`), bracelet size (`S/M`/`M/L`), or alternate metal finish (`variant.finish`), making 14 of the 23 seeded variants unreachable in the UI.
  - PDP **never** checks or renders `stockCount` or an out-of-stock state, and if `variants` is empty it passes `product.id` as `variantId` to `AddToCartButton` and `WishlistButton`.
- **Breakage — Listing & Quick-Add Components:**
  - `ProductCard` (`src/components/store/product-card.tsx`), `StitchHero` (`src/components/home/StitchHero.tsx`), and `CompleteTheStack` (`src/components/store/CompleteTheStack.tsx`) all add `product.variants[0]` blindly.
  - `ProductCard` displays `product.startingPriceInPaise` (`Math.min`) while adding `variants[0].id` (price mismatch if `variants[0]` is not the cheapest variant), and renders an `"Out of Stock"` badge when `!product.inStock` **without disabling** the `+ Add to bag` / `Add` buttons.
  - `StitchHero` and `CompleteTheStack` do not check `inStock` or `stockCount` at all.

### Step 2: Client State (`src/store/useCartStore.ts`, `src/store/useWishlistStore.ts`)
- **Cart (`useCartStore`, persisted in `localStorage` key `'jewelry-cart'`):**
  - `CartItem` schema: `{ variantId, productId, slug, title, image, priceInPaise, quantity }`.
  - Keys on `variantId` (good), **but** omits `sku`, `size`, `finish`, and `stockCount` (available stock cap).
  - `CartDrawer` (`src/components/store/cart-drawer.tsx`) and `CartPageView` (`src/components/store/cart-page-view.tsx`) do not display selected variant specs or enforce a max `stockCount` on `+` quantity clicks.
- **Wishlist (`useWishlistStore`, persisted in `localStorage` key `'jewelry-wishlist'`):**
  - `WishlistItem` schema: `{ productId, variantId, slug, title, image, priceInPaise, metalType }`.
  - Keys on `productId` (`toggleWishlist`, `removeItem`, `isWishlisted`), storing only whichever `variantId` was active/default when saved.

### Step 3: Checkout Order Creation (`src/components/store/checkout-view.tsx`, `src/app/api/checkout/create-order/route.ts`)
- **Price Recalculation:** `POST /api/checkout/create-order` queries `productVariants` by `uniqueVariantIds` (joined to `products`), validates `variant.product.isActive`, and sums `variant.priceInPaise * quantity` server-side before calling `razorpay.orders.create`.
- **Breakage — Zero Stock Validation or Reservation:**
  - `create-order/route.ts` **never checks `variant.stockCount`** (`stockCount <= 0` or `quantity > variant.stockCount` both succeed!).
  - It creates the Razorpay order and inserts `orders` (`status: 'PENDING'`) + `order_items` without reserving stock (`reserved_stock` `NOT FOUND`).
- **Legacy / Insecure Route (`src/app/api/checkout/prototype/route.ts`):**
  - Public, unauthenticated `POST /api/checkout/prototype` is still live. It creates `PENDING` orders (`razorpayOrderId: 'proto_<uuid>'`), skips stock checks, skips payment, and sends an `"Aurelia Order Confirmation"` email via Resend.

### Step 4: Payment Verification & Razorpay Webhook (`src/app/api/checkout/verify/route.ts`, `src/app/api/webhooks/razorpay/route.ts`, `src/lib/razorpay.ts`)
- Both `POST /api/checkout/verify` (HMAC verified via `verifyCheckoutSignature`) and `POST /api/webhooks/razorpay` (`payment.captured`, HMAC verified via `verifyWebhookSignature` + `webhookEvents` PK idempotency) call `finalizePaidOrder` in `src/lib/razorpay.ts`.
- **Atomic Transition & Stock Decrement (`finalizePaidOrder`):**
  - Inside `db.transaction`: updates `orders` where `razorpayOrderId` matches AND `status = 'PENDING'` to `'PAID'`, then loops over `order_items` and runs:
    `stockCount: sql\`GREATEST(${productVariants.stockCount} - ${item.quantity}, 0)\``.
- **Breakage — Overselling Race Condition:**
  - Because `create-order` never checks stock and `finalizePaidOrder` uses `GREATEST(stock_count - qty, 0)` without a `stock_count >= quantity` guard (or `SELECT ... FOR UPDATE` / conditional `UPDATE`), two concurrent buyers purchasing the last unit both pay via Razorpay, both transition to `'PAID'`, and stock silently clamps to `0`.
- **Failure / Refund Stock Handling:**
  - `payment.failed` webhook marks `PENDING` orders as `FAILED` (stock untouched).
  - `refund.processed` webhook (`src/app/api/webhooks/razorpay/route.ts`) and `issueRazorpayRefund` (`src/app/admin/orders/actions.ts`) set `orders.status = 'REFUNDED'`, **but NEITHER restores `product_variants.stock_count`**.

### Step 5: Admin Inventory & Order Console (`/admin`, `/admin/products/*`, `/admin/orders/*`)
- **Admin Overview (`src/app/admin/page.tsx`, `src/lib/queries/admin.ts`):**
  - `getAdminOperationsOverview` queries `pendingOrdersCount` and `inactiveProductsCount`, but **does NOT query `product_variants.stock_count`** (no low-stock or out-of-stock SKU alerts).
- **Admin Products (`src/app/admin/products/page.tsx`, `src/app/admin/products/[id]/edit/page.tsx`, `src/components/admin/ProductForm.tsx`, `src/app/admin/products/actions.ts`):**
  - `ProductForm` only accepts a single `priceInRupees` and has **no UI** for variants, SKU, size, or `stockCount`.
  - `createProduct` inserts a single `product_variants` row with `size: null` and **`HARDCODED` `stockCount: 99`**.
  - `updateProduct` only updates `existingProduct.variants[0]` (`priceInPaise` and `finish`). Additional seeded variants (other sizes/finishes) cannot be viewed, added, edited, or restocked in the admin UI, and changing `metalType` on a multi-variant product silently leaves `variants[1..N].finish` out of sync.
- **Order Receipt Security (`src/app/orders/[id]/page.tsx`):**
  - No `auth()` / `userId` / token check; any caller with a valid UUID can read full customer PII (`fullName`, address, email, phone).

---

## 3. Logistics & Shiprocket Gap Matrix

| Capability | Needed for Phase 1 (Manual Shiprocket CSV / Dashboard) | Needed for Phase 2 (Automated Shiprocket REST API) | Currently Implemented |
| --- | --- | --- | --- |
| **Checkout Address & Contact Validation** | Strict 10-digit Indian phone normalization, strict 6-digit pincode (`/^[1-9][0-9]{5}$/`), separate landmark/address lines | Same + pincode serviceability gate before payment | **Partial:** `checkout-view.tsx` checks non-empty strings + email regex; `createOrderSchema` (`create-order/route.ts`) only checks `.min(1)` on `customerPhone` and `pincode` (`NOT FOUND`: 10-digit phone or 6-digit pincode regex) |
| **Pincode ETA & Serviceability** | Static/zone ETA display on PDP & Checkout | Real-time `/v1/external/courier/serviceability/` check, COD/Prepaid eligibility, dynamic EDD | **Mocked (`HARDCODED`):** `src/components/store/PincodeEstimator.tsx` checks `/^[1-9][0-9]{5}$/` locally with hardcoded prefix buckets (`400–421`, `METRO_PREFIXES`, else `4–6 business days`) and `localStorage` `'aurelia-pincode'` |
| **Product/Variant Parcel Specs** | Default or per-product/variant `weight_grams`, `length_cm`, `breadth_cm`, `height_cm`, `hsn_code` | Required per-shipment payload for `/v1/external/orders/create/adhoc` & rate/serviceability calls | **`NOT FOUND`:** No weight, dimension, or HSN columns on `products` or `product_variants` |
| **Order-Item SKU Snapshot** | `sku_snapshot` on `order_items` (or reliable join) for Shiprocket bulk CSV `SKU` column | Line-item `sku` required in Shiprocket adhoc order payload (`order_items[].sku`) | **`NOT FOUND`:** `order_items` only stores `variant_id` (nullable `onDelete: 'set null'`), `product_title_snapshot`, `variant_specs_snapshot` |
| **Admin CSV Export (`/api/admin/orders/export`)** | Shiprocket Bulk Upload schema: line-item rows with `Order ID`, `Order Date`, `Customer Name`, `Phone` (10-digit), `Address Line 1/2`, `City`, `State`, `Pincode`, `SKU`, `Product Name`, `Qty`, `Selling Price`, `Payment Method (Prepaid/COD)`, `Weight (kg)`, `L/B/H (cm)` | Optional audit export | **Partial (Incompatible with Shiprocket):** `src/app/api/admin/orders/export/route.ts` outputs 1 row per order with 13 columns (`Order ID`, `Date`, `Status`, `Customer Name`, `Email`, `Phone`, `Address`, `City`, `State`, `Postal Code`, `Items Count`, `Total (INR)`, `Payment Ref`). Missing `SKU`, `Product Name`, per-item `Qty`/`Price`, `Payment Method`, `Weight`, and `Dimensions` |
| **Copy Shipping Details** | Formatted address + phone + email + order ref + SKU/items summary | Quick reference in admin | **Partial:** `src/components/admin/CopyShippingButton.tsx` copies name, address lines, city/state/pincode, country, phone, email (no Order ID, SKUs, or items) |
| **Shipment Tracking Persistence** | Persist `courier_name`, `awb_code`, `tracking_url`, `tracking_note`, `shipped_at`, `delivered_at` on `orders` | Also persist `shiprocket_order_id`, `shiprocket_shipment_id`, `shipment_status` | **`NOT FOUND`:** `OrderStatusForm.tsx` accepts `trackingNote` (`maxLength={300}`), but `updateOrderStatus` (`src/app/admin/orders/actions.ts`) discards it after emailing instead of saving to DB |
| **Customer Tracking & Emails** | Include persisted courier/AWB/tracking link in `SHIPPED` Resend email & `/orders/[id]` | Auto-dispatch on Shiprocket webhook events (`IN_TRANSIT`, `OUT_FOR_DELIVERY`, `DELIVERED`) | **Partial:** `sendOrderStatusEmail` (`src/lib/email.ts`) renders ephemeral `trackingNote`; `/orders/[id]` (`src/app/orders/[id]/page.tsx`) shows `status` only, no tracking info |
| **Shiprocket API & Webhook Plumbing** | Not required | `src/lib/shiprocket.ts` (auth token cache, `/orders/create/adhoc`, `/courier/serviceability`, `/courier/generate/label`), `/api/shipping/serviceability`, `/api/webhooks/shiprocket` | **`NOT FOUND`** |

---

## 4. High-Risk Bugs & Launch Blockers

### P0 — Critical Launch Blockers
1. **Unauthenticated PII Leak on `/orders/[id]` (`src/app/orders/[id]/page.tsx`):** Any visitor with an order UUID can view customer full name, street address, pincode, email, and phone without signing in or owning `order.userId`.
2. **Overselling & Negative/Clamped Stock Race Condition (`src/app/api/checkout/create-order/route.ts`, `src/lib/razorpay.ts`):** `create-order` never checks `product_variants.stock_count`, allowing purchases of `stockCount === 0` or `quantity > stockCount`. `finalizePaidOrder` uses `GREATEST(stockCount - quantity, 0)` without a `stock_count >= quantity` condition, allowing concurrent buyers to pay for the same last unit.
3. **Unauthenticated Free-Order / Email-Spam Endpoint (`src/app/api/checkout/prototype/route.ts`):** Still publicly reachable; creates `PENDING` orders with `proto_<uuid>` and sends Resend confirmation emails without payment or authentication.
4. **Missing Drizzle Migrations (`drizzle/0000_productive_vapor.sql`):** Only `users` is tracked in SQL migrations; `products`, `product_variants`, `orders`, `order_items`, `webhook_events`, `order_status` enum, and all RLS policies are missing from `drizzle/`.
5. **Broken Variant Selection & Unreachable SKUs (`src/app/products/[slug]/page.tsx`, `src/components/store/product-card.tsx`):** PDP has no size/finish selector and always passes `variants[0]` (or `product.id` if no variants exist). Out-of-stock products can still be added to cart from `ProductCard`, PDP, `StitchHero`, and `CompleteTheStack`.

### P1 — High-Risk Operational & Logistics Gaps
6. **Admin Cannot Manage Multi-Variant SKUs or Stock (`src/components/admin/ProductForm.tsx`, `src/app/admin/products/actions.ts`):** `createProduct` hardcodes `stockCount: 99`; `updateProduct` only edits `variants[0]` and cannot edit SKU, size, stock, or additional variants; `/admin` overview lacks low-stock SKU alerts.
7. **Refunds Do Not Restock Inventory (`src/app/admin/orders/actions.ts`, `src/app/api/webhooks/razorpay/route.ts`):** Neither `issueRazorpayRefund` nor the `refund.processed` webhook increments `product_variants.stock_count`.
8. **CSV Export Incompatible with Shiprocket Bulk Import (`src/app/api/admin/orders/export/route.ts`):** Exports 1 row per order without SKU, product name, per-item qty/price, payment method (`Prepaid`/`COD`), weight, or dimensions.
9. **Tracking Details Discarded on Status Update (`src/app/admin/orders/actions.ts`, `src/db/schema.ts`):** `trackingNote` entered in `OrderStatusForm.tsx` is never stored in `orders`, and `orders` lacks `courier_name`, `awb_code`, `tracking_url`, `shipped_at`, and `delivered_at`.
10. **Unvalidated Phone & Pincode at Checkout (`src/app/api/checkout/create-order/route.ts`, `src/components/store/checkout-view.tsx`):** Checkout accepts non-10-digit phones and non-6-digit pincodes, causing Shiprocket rejections during fulfillment.
11. **Price & Variant Mismatch in Cart/Cards (`src/components/store/product-card.tsx`, `src/store/useCartStore.ts`):** `ProductCard` uses `startingPriceInPaise` (`Math.min`) with `variants[0].id`, and `CartItem` does not store `sku`, `size`, `finish`, or max `stockCount`.

---

## 5. Exact File Manifest for Implementation (Phase 1)

| Layer | File Path | Planned Phase 1 Responsibility |
| --- | --- | --- |
| **Schema & Migrations** | `src/db/schema.ts` | Add `weight_grams`, `length_cm`, `breadth_cm`, `height_cm`, `hsn_code` (products/variants), `low_stock_threshold` / `is_active` (variants), `sku_snapshot` on `order_items`, and tracking/fulfillment columns (`courier_name`, `awb_code`, `tracking_url`, `tracking_note`, `payment_method`, `shipped_at`, `delivered_at`) on `orders` |
| **Migrations** | `drizzle/*` (new generated SQL migration) | Capture full schema + RLS parity via `drizzle-kit generate` |
| **Seed** | `src/db/seed.ts` | Seed default weights/dimensions/HSN and upsert variant attributes cleanly |
| **Storefront Queries** | `src/lib/queries/products.ts` | Ensure variant ordering, per-variant stock/availability helpers, and `startingPriceInPaise` consistency |
| **Storefront PDP** | `src/app/products/[slug]/page.tsx` + new variant selector client component in `src/components/store/` | Interactive size/finish/SKU selector, live price & stock display, disable Add to Bag when selected variant `stockCount <= 0` |
| **Storefront Cards & Quick Add** | `src/components/store/product-card.tsx`, `src/components/home/StitchHero.tsx`, `src/components/store/CompleteTheStack.tsx`, `src/components/store/add-to-cart-button.tsx` | Pick first in-stock variant or route to PDP for multi-variant selection; disable add buttons when out of stock |
| **Client State & Bag** | `src/store/useCartStore.ts`, `src/store/useWishlistStore.ts`, `src/components/store/cart-drawer.tsx`, `src/components/store/cart-page-view.tsx` | Store `sku`, `size`, `finish`, `stockCount` on `CartItem`; display variant specs and cap quantity against `stockCount` |
| **Checkout UI & Validation** | `src/components/store/checkout-view.tsx`, `src/app/api/checkout/create-order/route.ts` | Strict 10-digit Indian phone normalization & 6-digit pincode Zod validation; pre-check `stockCount >= quantity`; record `skuSnapshot` in `order_items` |
| **Checkout Security** | `src/app/api/checkout/prototype/route.ts` | Disable or gate behind non-production/admin guard |
| **Payment & Stock Atomicity** | `src/lib/razorpay.ts`, `src/app/api/checkout/verify/route.ts`, `src/app/api/webhooks/razorpay/route.ts` | Enforce conditional `stock_count >= quantity` inside transaction, handle oversell edge case cleanly, and restore stock on `refund.processed` |
| **Customer Orders & Auth** | `src/app/orders/[id]/page.tsx` | Enforce Clerk `auth()` ownership (`order.userId === userId`) or signed order access token check before rendering PII; display persisted tracking info |
| **Admin Queries & Overview** | `src/lib/queries/admin.ts`, `src/app/admin/page.tsx` | Add low-stock / out-of-stock SKU query & alert card; include variant stock totals on product list |
| **Admin Product & Variant CRUD** | `src/components/admin/ProductForm.tsx`, `src/app/admin/products/actions.ts`, `src/app/admin/products/page.tsx`, `src/app/admin/products/[id]/edit/page.tsx` | Multi-variant editor (SKU, size, finish, price, `stockCount`, `isActive`, weight/dimensions/HSN) replacing hardcoded `stockCount: 99` |
| **Admin Order Fulfillment & CSV** | `src/app/admin/orders/actions.ts`, `src/components/admin/OrderStatusForm.tsx`, `src/app/admin/orders/[id]/page.tsx`, `src/components/admin/CopyShippingButton.tsx`, `src/app/api/admin/orders/export/route.ts`, `src/lib/email.ts` | Persist `courierName`, `awbCode`, `trackingUrl`, `trackingNote`, `shippedAt`, `deliveredAt`; restore stock on `issueRazorpayRefund`; render tracking link in Resend emails; export Shiprocket-compatible line-item CSV |
