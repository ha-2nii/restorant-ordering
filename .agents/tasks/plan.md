# Implementation Plan — Habesha Bites React Migration

Migrate the Habesha Bites restaurant ordering app frontend from vanilla HTML/CSS/JS to React (Vite + React Router).
The PHP backend at `habesha-bites/api/` is **not touched**.
All new code lives in `habesha-bites/react-app/`.

---

## Reference: existing source files

| Vanilla file | What it does |
|---|---|
| `index.html` | Hero, restaurants grid, explore-menu section, reviews, deals, footer; cart drawer and dish-modal overlays |
| `login.html` | Split-panel auth page (left promo + right login/register form with tabs) |
| `profile.html` | Profile hero card, order history, saved addresses, stats |
| `admin.html` | Sidebar + header + 4 sections: dashboard/KPIs, orders table, menu grid, customers table |
| `script.js` | Menu fetch → localStorage fallback, cart state, promo codes, dish modal, toast, location modal, order placement, tracking sim, header scroll |
| `admin.js` | Admin state init, hybrid API/localStorage data load, all render/CRUD functions, toast |
| `style.css` | `:root` design tokens + all component styles (header, hero, food cards, cart drawer, modals, toasts, footer) |
| `admin.css` | Admin sidebar, header bar, KPI cards, order table, menu grid, status badges |

---

## Step 1 — Scaffold the Vite + React app

**What to do:** Run `npm create vite@latest react-app -- --template react` inside `habesha-bites/`, then install dependencies and React Router. This creates the standard Vite scaffold (`src/`, `public/`, `vite.config.js`, `package.json`).

**Files created by scaffold (not hand-written):**
- `habesha-bites/react-app/` — entire directory created by Vite
- `habesha-bites/react-app/package.json`
- `habesha-bites/react-app/vite.config.js` (overwritten in Step 2)
- `habesha-bites/react-app/index.html`
- `habesha-bites/react-app/src/main.jsx`
- `habesha-bites/react-app/src/App.jsx`

**Commands:**
```bash
cd "c:\Users\hp\Desktop\restorant ordering\habesha-bites"
npm create vite@latest react-app -- --template react
cd react-app
npm install
npm install react-router-dom
```

**Verify:** `npm run dev` starts without errors; default Vite page loads at `http://localhost:5173`.

---

## Step 2 — Configure Vite

**What to do:** Replace the generated `vite.config.js` with a custom config that:
1. Sets `publicDir` to `../` (the `habesha-bites/` root) so all images at `/images/…` and static assets resolve correctly during dev.
2. Proxies `/api` to `http://localhost` (Apache/XAMPP PHP backend).
3. Sets `base: '/'`.

**File to modify:** `habesha-bites/react-app/vite.config.js`

**Exact content:**
```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  publicDir: resolve(__dirname, '..'),
  base: '/',
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost',
        changeOrigin: true,
      },
    },
  },
});
```

**Verify:** After saving, `npm run dev` still starts. Visiting `http://localhost:5173/images/hero-clean-bg.jpg` returns the actual image file from `habesha-bites/images/`.

---

## Step 3 — Replace `index.html` head (fonts + icons)

**What to do:** Edit `habesha-bites/react-app/index.html` to add the same `<link>` tags that all vanilla pages share: Font Awesome 6.5.1, Google Fonts (Plus Jakarta Sans, Playfair Display, DM Serif Display, Dancing Script, Satisfy). Remove the Vite placeholder title; set it to "Habesha Bites | Good Food Delivered".

**File to modify:** `habesha-bites/react-app/index.html`

**Key `<head>` additions (copy verbatim from `index.html`):**
```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Dancing+Script:wght@700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,600;1,700;1,800&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,600&family=Satisfy&display=swap" rel="stylesheet">
```

**Verify:** After hot-reload, font-awesome icons render in the React app shell.

---

## Step 4 — Create `src/index.css` (global styles)

**What to do:** Create `src/index.css` by copying **the entire `:root` block** from `style.css` (lines 1–60 of that file, the CSS custom-property definitions) plus the global reset rules (`*, *::before, *::after`, `html`, `body`, `a`, `button`, `img`, `.container`). Then `@import url(...)` the same Google Fonts. Do **not** copy component-level rules here — those are imported per-component in Step 9.

This file is `src/index.css`; it is imported once in `src/main.jsx`.

**File to create:** `habesha-bites/react-app/src/index.css`

**Key contents (from `style.css`):**
```css
/* Copy from style.css: the @import url(...) for Google Fonts, then the
   entire :root { } block with all 30+ custom properties, then the
   reset block (*, html, body, a, button, img, .container). */
```

Design token reference (all from `style.css :root`):
- Colors: `--bg-body:#f8f7f4`, `--bg-surface:#fff`, `--bg-surface-alt:#f3efe6`, `--primary:#123d32`, `--primary-hover:#0c2b23`, `--primary-light:#e8f3ef`, `--accent:#f25430`, `--accent-hover:#d9401e`, `--accent-light:#fef1ed`, `--dark:#141716`, `--text-main:#1d211f`, `--text-muted:#6e736e`, `--text-subtle:#969c96`, `--border-light:#e8e4dc`, `--border-focus:#123d32`, `--star:#ffaa00`, `--badge-green:#22c55e`
- Typography: `--font-sans:'Plus Jakarta Sans',…`, `--font-serif:'Playfair Display',…`
- Radius: `--radius-xs:6px` through `--radius-full:9999px`
- Shadows: `--shadow-sm` through `--shadow-xl`
- Transitions: `--transition-fast`, `--transition-smooth`

**Verify:** `npm run dev` — no CSS errors in console; `var(--primary)` resolves when inspected via devtools.

---

## Step 5 — Create `src/main.jsx`

**What to do:** Replace the generated `main.jsx` with one that:
- Imports `./index.css`
- Wraps `<App />` in `React.StrictMode`
- Uses `ReactDOM.createRoot`

**File to modify:** `habesha-bites/react-app/src/main.jsx`

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Verify:** App renders without console errors.

---

## Step 6 — Create API modules

**What to do:** Create four thin fetch wrappers in `src/api/`. They mirror the calls scattered through `script.js` and `admin.js`. All functions are `async` and return parsed JSON (or throw on failure).

**Files to create:** `habesha-bites/react-app/src/api/menuApi.js`, `authApi.js`, `ordersApi.js`, `adminApi.js`

---

### `src/api/menuApi.js`
**Purpose:** Fetch the public menu. Corresponds to `fetchDynamicMenu()` in `script.js`.

```js
// GET /api/menu/get_menu.php
// Returns: { success, items: [{id, name, category, price, image, description, is_available}] }
export async function fetchMenu() { … }
```

Shape returned (after mapping, matches `script.js` MENU_DATA items):
```js
{
  id: String,          // String(item.id)
  name: String,
  cuisine: String,     // item.category || "Habesha"
  price: Number,       // parseFloat
  prepTime: "20-30m",
  rating: 5.0,
  reviews: 1,
  isPopular: false, isChefPick: false, isSpicy: false, isVegetarian: false,
  image: String,       // item.image || unsplash fallback
  description: String,
  addons: []
}
```

**Fallback:** If the API throws or `data.success` is false, the function throws — the hook handles the localStorage fallback.

---

### `src/api/authApi.js`
**Purpose:** Auth CRUD. Corresponds to login/register form submit and profile fetch in `login.html` / `profile.html`.

```js
export async function login({ email, password }) {
  // POST /api/auth/login.php  body: JSON {email, password}
  // Returns: { success, user: {id, name, email, phone, city, role} }
}

export async function register({ name, email, password, phone }) {
  // POST /api/auth/register.php  body: JSON
  // Returns: { success, message }
}

export async function logout() {
  // GET /api/auth/logout.php
}

export async function getMe(userId) {
  // GET /api/auth/me.php?user_id=<id>
  // Returns: { success, isLoggedIn, user, stats:{completed_orders, saved_addresses, favorite_dishes} }
}
```

---

### `src/api/ordersApi.js`
**Purpose:** Create a new order. Corresponds to the checkout button handler in `script.js`.

```js
export async function createOrder(payload) {
  // POST /api/orders/create.php  body: JSON
  // payload shape (from script.js):
  // { user_id, customer_name, customer_email, customer_phone, delivery_address,
  //   items:[{menu_item_id, item_name, quantity, unit_price, total_price, spice_level, notes}],
  //   subtotal, discount_amount, delivery_fee, total_amount, payment_method, order_notes }
  // Returns: { success, order_number }
}

export async function getUserOrders(userId) {
  // GET /api/orders/get_orders.php?user_id=<id>
  // Returns: { success, orders: [...] }
}
```

---

### `src/api/adminApi.js`
**Purpose:** Admin data access. Corresponds to `loadAllAdminData()` in `admin.js`.

```js
export async function fetchStats()       // GET /api/admin/stats.php → { success, stats }
export async function fetchAdminOrders() // GET /api/admin/get_orders.php → { success, orders }
export async function fetchAdminMenu()   // GET /api/admin/manage_menu.php → { success, items }
export async function fetchCustomers()   // GET /api/admin/customers.php → { success, customers }
export async function updateOrderStatus(orderId, status) // POST /api/admin/update_order_status.php
export async function saveDish(dish)    // POST /api/admin/manage_menu.php (add/edit)
export async function deleteDish(id)    // DELETE /api/admin/manage_menu.php?id=<id>
export async function toggleDish(id, available) // PATCH /api/admin/manage_menu.php
```

**Verify (all 4 files):** `npm run build` completes with no TypeScript/import errors.

---

## Step 7 — Create `context/CartContext.jsx`

**What to do:** Implement the global cart state. This replaces `state.cart`, `saveCart()`, `updateCartUI()`, `applyPromoCode()`, and all cart manipulation in `script.js`.

**File to create:** `habesha-bites/react-app/src/context/CartContext.jsx`

**Shape of a cart item** (from `script.js` `state.cart`):
```js
{
  uniqueId: `${dishId}-${Date.now()}`,  // string, used as React key and for removal
  dishId: String,
  name: String,
  image: String,
  unitPrice: Number,   // base price + selected addons total
  quantity: Number,    // ≥ 1
  spice: String,       // "Mild" | "Medium Warm" | "Extra Hot"
  addons: Array,       // [{ name, price }]
  notes: String
}
```

**localStorage key:** `habeshabites_cart`

**Context value exposed:**
```js
{
  items,            // cart item array
  totalCount,       // items.reduce(sum, qty)
  subtotal,         // items.reduce(sum, unitPrice*qty)
  deliveryFee,      // 50 Birr; FREE (0) if subtotal > 500
  discount,         // derived from appliedPromo
  total,            // subtotal - discount + deliveryFee
  appliedPromo,     // { code, pct, label } | null
  addItem(dish, qty, spice, addons, notes),
  quickAdd(dish),   // adds 1 qty, mild spice, no addons — merges if identical
  removeItem(uniqueId),
  updateQuantity(uniqueId, delta),  // removes if qty reaches 0
  clearCart(),
  applyPromo(code), // validates against PROMO_CODES map, returns { ok, message }
}
```

**PROMO_CODES map** (from `script.js`):
```js
const PROMO_CODES = {
  WELCOME20: { pct: 20, label: "20% welcome discount" },
  FREESHIP:  { pct: 0,  label: "Free delivery unlocked" },
  WEEKEND30: { pct: 30, label: "30% weekend deal" },
  HABESHA20: { pct: 20, label: "20% Habesha special" },
  FEAST10:   { pct: 10, label: "10% feast deal" },
};
```

**Implementation notes:**
- Load initial items from `localStorage.getItem("habeshabites_cart")` on mount (also check legacy key `biteroute_cart` as `script.js` does).
- Use `useReducer` with actions: `ADD_ITEM`, `REMOVE_ITEM`, `UPDATE_QTY`, `CLEAR`, `APPLY_PROMO`.
- `useEffect` syncs state to localStorage on every change.
- Export `useCart()` custom hook that throws if used outside the provider.

**Verify:** `npm run build` succeeds. In devtools, adding an item to cart persists to `localStorage.habeshabites_cart`.

---

## Step 8 — Create `context/AuthContext.jsx`

**What to do:** Implement user auth state. Replaces the `state.user` handling spread across `script.js`, `admin.js`, and the login form script.

**File to create:** `habesha-bites/react-app/src/context/AuthContext.jsx`

**localStorage key:** `habeshabites_user`

**Context value exposed:**
```js
{
  user,          // { id, name, email, phone, city, role } | null
  isLoading,     // true while loadMe() is in-flight
  login(email, password),    // calls authApi.login(), sets user, saves to localStorage
  register(name, email, password, phone), // calls authApi.register()
  logout(),      // calls authApi.logout(), clears localStorage, sets user to null
  loadMe(),      // calls authApi.getMe(user.id); used by ProfilePage on mount
  profileStats,  // { completed_orders, saved_addresses, favorite_dishes } | null; set by loadMe
}
```

**Implementation notes:**
- Read `localStorage.getItem("habeshabites_user")` on init for hydration.
- `login()` and `register()` should re-throw API errors so the form can display them.
- If the API is offline (network error), `login()` falls back to storing the credential object directly in state/localStorage so the site stays usable (match `script.js` resilience pattern).
- Export `useAuth()` custom hook.

**Verify:** `npm run build` succeeds.

---

## Step 9 — Create style files

**What to do:** Copy component-level CSS from the existing files into `src/` so each component can import its own styles. Create two aggregator files plus an admin-specific one.

**Files to create:**

### `src/styles/app.css`
Copy **all** component CSS from `style.css` that is not already in `index.css` (i.e., everything after the global reset): `.site-header`, `.brand-logo`, `.navbar-*`, `.hero-section`, `.restaurants-*`, `.explore-menu-*`, `.food-card`, `.menu-filter-toolbar`, `.cart-drawer-overlay`, `.cart-drawer`, `.cart-*`, `.modal-overlay`, `.modal-card`, `.addon-row`, `.toast`, `.toast-container`, `.deals-*`, `.reviews-*`, `.refer-card`, `.site-footer`, footer grid columns, responsive `@media` blocks.

Corresponds to: entire `style.css` minus `:root` and global reset.

### `src/styles/admin.css`
Copy the **entire** `admin.css` file verbatim.

### `src/styles/login.css`
Copy the `<style>` block from inside `login.html`'s `<head>` (the `auth-page-container`, `auth-card-wrapper`, `auth-promo-panel`, `auth-form-panel`, `auth-form`, etc. styles).

### `src/styles/profile.css`
Copy the `<style>` block from inside `profile.html`'s `<head>`.

**Import pattern:** Each page component imports its matching style file. `Header.jsx` and `Footer.jsx` import `app.css` (or it's imported in `App.jsx`).

**Verify:** `npm run build` — no missing import errors.

---

## Step 10 — Create `src/hooks/useMenu.js`

**What to do:** Encapsulate menu fetch + localStorage fallback logic from `fetchDynamicMenu()` in `script.js`.

**File to create:** `habesha-bites/react-app/src/hooks/useMenu.js`

```js
// Returns: { menuData, loading, error, refetch }
export function useMenu() {
  // 1. Try GET /api/menu/get_menu.php via menuApi.fetchMenu()
  // 2. On failure, read localStorage.getItem("habeshabites_admin_menu"),
  //    parse, filter is_available==1, map to same shape as menuApi returns.
  // 3. If that is also empty, menuData = [].
  // 4. Clear stale mock data: if any item has name==="Special Sizzling Ribeye Tibs"&&id===1, reset to [].
}
```

**Verify:** Renders an empty grid with the "No dishes yet" state when both API and localStorage are absent.

---

## Step 11 — Create `src/hooks/useOrders.js`

**What to do:** Fetch user order history for ProfilePage.

**File to create:** `habesha-bites/react-app/src/hooks/useOrders.js`

```js
// Returns: { orders, loading, error }
export function useOrders(userId) {
  // GET /api/orders/get_orders.php?user_id=userId
  // If API fails, read localStorage.getItem("habeshabites_admin_orders"),
  // filter by customer matching the current user (by name or id).
}
```

**Verify:** `npm run build` succeeds.

---

## Step 12 — Create `components/UI/Toast.jsx` and `context/ToastContext.jsx`

**What to do:** Implement the global toast notification system. This replaces `showToast()` in both `script.js` and `admin.js`. Two files are needed: a context that holds a toast queue, and the Toast renderer component.

**Files to create:**
- `habesha-bites/react-app/src/context/ToastContext.jsx`
- `habesha-bites/react-app/src/components/UI/Toast.jsx`

---

### `src/context/ToastContext.jsx`
```js
// Context value:
// { showToast(message: string, type: 'success'|'error'|'info'|'warning') }
// Internal state: toasts array [{ id, message, type }]
// Each toast auto-removes after 3200ms (matches script.js setTimeout).
// Export useToast() hook.
```

---

### `src/components/UI/Toast.jsx`
**Corresponds to:** `.toast-container` + `.toast` in `index.html` (bottom of `<body>`) and the `showToast()` function in `script.js`.

**CSS classes to use** (from `style.css` — search for `.toast`):
- Container: `toast-container` — fixed position bottom-right
- Item: `toast success` / `toast error` / `toast info`
- Each toast contains a Font Awesome icon + `<span>` with the message

```jsx
// Props: none — reads from ToastContext, renders all active toasts
// Icon map (from script.js showToast):
//   success → fa-circle-check
//   error   → fa-triangle-exclamation
//   info    → fa-circle-info
// Auto-dismiss: apply opacity/transform fade-out at 3200ms, remove at 3560ms
```

**Verify:** Calling `showToast("test", "success")` from any component renders a green toast that disappears after ~3s.

---

## Step 13 — Create `components/UI/LocationModal.jsx`

**What to do:** The city-selector modal. Corresponds to `#locationModalOverlay` in `index.html` and `openLocationModal()` / `closeLocationModal()` in `script.js`.

**File to create:** `habesha-bites/react-app/src/components/UI/LocationModal.jsx`

**Props:**
```js
{
  isOpen: Boolean,
  currentCity: String,
  onClose: fn,
  onSelect: fn(city: String),
}
```

**Cities list** (from `index.html` `.city-select-btn` buttons):
- "Addis Ababa, Ethiopia"
- "Dire Dawa, Ethiopia"
- "Hawassa, Ethiopia"
- "Bahir Dar, Ethiopia"

**CSS classes:** `modal-overlay`, `modal-card` (max-width 440px), `.city-select-btn` styles defined inline in `index.html` — replicate them here.

**Behavior on select:** calls `onSelect(city)`, which the parent stores in a `deliveryLocation` state, and calls `showToast("📍 Delivery location set to " + city, "success")`.

**Verify:** Clicking the location pill in the header opens the modal; selecting a city updates the pill text and shows a toast.

---

## Step 14 — Create `components/UI/StarRating.jsx`

**What to do:** Reusable star rating display used in review cards and food cards.

**File to create:** `habesha-bites/react-app/src/components/UI/StarRating.jsx`

**Props:** `{ rating: Number, max?: Number (default 5) }`

Renders `<i class="fa-solid fa-star">` icons. Uses `var(--star)` color (`#ffaa00`).

**Verify:** `npm run build` succeeds.

---

## Step 15 — Create `components/Layout/Header.jsx`

**What to do:** The sticky site header. Corresponds to `<header class="site-header">` in `index.html`.

**File to create:** `habesha-bites/react-app/src/components/Layout/Header.jsx`

**Props:** none — reads from CartContext (`totalCount`), AuthContext (`user`), and local state.

**State (local):**
```js
const [isScrolled, setIsScrolled] = useState(false);     // adds .scrolled class
const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
const [deliveryCity, setDeliveryCity] = useState("Addis Ababa, Ethiopia");
const [isLocationModalOpen, setLocationModalOpen] = useState(false);
```

**Structure** (from `index.html` `<header>`):
1. Brand logo: `<a>` with `.brand-icon` (Font Awesome `fa-location-dot`) + `.brand-text` (HabeshaBites name + slogan).
2. `<nav class="navbar-nav">` — `<ul class="navbar-links">` with 5 `<NavLink>` items:
   - Home → `/#home` (use `<a href="#home">` for anchor, or `<Link to="/">`)
   - Explore → `/#explore`
   - Offers → `/#offers`
   - Track Order → `/profile`
   - About Us → `/#about-us`
3. `.header-actions`: location pill button (opens LocationModal), user avatar link to `/profile`, cart button with `cart-badge`.
4. Mobile menu toggle button.

**scroll behavior:** `useEffect` → `window.addEventListener('scroll', …)` toggles `isScrolled`; adds/removes `.scrolled` on the `<header>`.

**Avatar:** If `user` is logged in, show first letter initial in a circle; otherwise show generic avatar image (the Unsplash URL from `index.html`).

**React Router `NavLink`:** Use `NavLink` for `/profile` and `/admin` links; for hash links on the homepage use plain `<a href="#section-id">`.

**Renders:** `<LocationModal>` (Step 13) with `isOpen={isLocationModalOpen}`.

**CSS:** imports `../../styles/app.css` (which has `.site-header`, `.header-inner`, `.brand-logo`, `.navbar-*`, `.header-actions`, `.location-pill`, `.cart-icon-btn`, `.cart-badge`, `.mobile-menu-toggle` and responsive `@media` blocks).

**Verify:** Header renders with cart badge; badge count updates when items are added to cart.

---

## Step 16 — Create `components/Layout/Footer.jsx`

**What to do:** The site footer. Corresponds to `<footer class="site-footer">` in `index.html`.

**File to create:** `habesha-bites/react-app/src/components/Layout/Footer.jsx`

**Props:** none

**Structure** (from `index.html` `<footer>`):
- `.footer-top-grid` with 5 columns: brand+social, Company links, Support links, For Partners, Download App.
- Company links include `<Link to="/profile">`, `<Link to="/login">`, `<Link to="/admin">` (admin link styled amber with shield icon).
- Social icons: Facebook, Instagram, X-Twitter, TikTok — all `href="#"`.
- App Store / Google Play badges.
- `.footer-bottom-row`: copyright + tagline.

**Verify:** Footer renders correctly; `/admin` link navigates to admin page.

---

## Step 17 — Create `components/Menu/FoodCard.jsx`

**What to do:** A single menu item card. Corresponds to `createDishCardHTML()` in `script.js` and `.food-card` CSS.

**File to create:** `habesha-bites/react-app/src/components/Menu/FoodCard.jsx`

**Props:**
```js
{
  dish: {
    id, name, cuisine, price, prepTime, rating, reviews,
    isPopular, isChefPick, isSpicy, isVegetarian, image, description, addons
  },
  onQuickAdd: fn(dish),
  onCustomize: fn(dish),
}
```

**Structure** (from `createDishCardHTML()` in `script.js`):
- `.food-card` article
- `.food-card-media`: image with `.food-card-badges` (Chef's Pick or Best Seller badge), `.food-prep-tag` (clock icon + prepTime)
- `.food-card-body`: category pill, rating pill (star icon + rating + review count)
- `.food-title` with optional diet icons (🌶 for spicy, 🌿 for vegetarian)
- `.food-desc` (2-line clamp via CSS)
- `.food-card-footer`: price + two action buttons (customize `fa-sliders`, add `fa-plus`)

**Verify:** Food cards render in the grid with correct data; "Add" button triggers quick-add toast.

---

## Step 18 — Create `components/Menu/MenuGrid.jsx`

**What to do:** The filtered/searched menu grid container. Corresponds to `renderExploreMenuGrid()` in `script.js` and `#fullMenuFoodGrid` in `index.html`.

**File to create:** `habesha-bites/react-app/src/components/Menu/MenuGrid.jsx`

**Props:**
```js
{
  menuData: Array,     // full menu from useMenu()
  onQuickAdd: fn,
  onCustomize: fn,
}
```

**Local state:**
```js
const [activeFilter, setActiveFilter] = useState("all");
const [searchQuery, setSearchQuery] = useState("");
```

**Filter categories** (from `index.html` `.cat-tab-btn` buttons):
`all`, `Mediterranean`, `Italian`, `Asian`, `American`, `Mexican`, `Healthy`, `Desserts`, `Habesha`

**Filter logic** (from `script.js renderExploreMenuGrid()`):
1. If `activeFilter !== "all"`, filter `item.cuisine.toLowerCase() === activeFilter.toLowerCase()`.
2. If `searchQuery`, filter name/description/cuisine `.includes(query)`.

**Empty states:**
- If `menuData.length === 0`: render the "No dishes on the menu yet" card with link to `/admin`.
- If filtered result is empty: "No dishes found" card with a Reset Filters button that calls `setActiveFilter("all"); setSearchQuery("")`.

**Structure:**
- Section header row (title + subtitle)
- `.menu-filter-toolbar` containing `.menu-category-tabs` (tab buttons) + `.menu-search-wrapper` (search input with magnifying glass icon)
- `.menu-food-grid` containing `<FoodCard>` for each filtered item

**Verify:** Category tabs filter correctly; search input updates results on keystroke.

---

## Step 19 — Create `components/Menu/DishModal.jsx`

**What to do:** The dish customization modal. Corresponds to `#dishModalOverlay` in `index.html` and `openDishModal()`, `closeDishModal()`, `updateModalQty()`, `recalcModalPrice()`, `confirmAddToCart()` in `script.js`.

**File to create:** `habesha-bites/react-app/src/components/Menu/DishModal.jsx`

**Props:**
```js
{
  dish: Object | null,   // null = modal closed
  onClose: fn,
  onConfirm: fn(cartItem),  // called with the assembled cart item
}
```

**Local state:**
```js
const [qty, setQty] = useState(1);
const [spice, setSpice] = useState("Mild");
const [selectedAddons, setSelectedAddons] = useState([]);
const [notes, setNotes] = useState("");
```

**Reset on `dish` change:** `useEffect([dish])` resets all local state; sets initial spice to `dish.isSpicy ? "Medium Warm" : "Mild"` (from `script.js openDishModal()`).

**Price computation:**
```js
const addonsTotal = selectedAddons.reduce((s, a) => s + a.price, 0);
const lineTotal = (dish.price + addonsTotal) * qty;
```

**Structure** (from `index.html` `#dishModalOverlay`):
- `.modal-overlay` (backdrop click closes)
- `.modal-card` → `.modal-media-header` (dish image + close button)
- `.modal-content`: title, desc
- Spice level radio group (Mild / Medium Warm 🔥 / Extra Hot 🔥🔥)
- Add-ons checkbox list (renders `dish.addons` or "No add-ons" message)
- Special instructions text input
- `.modal-actions-bar`: qty stepper (minus/qty-display/plus) + "Add to Order" button showing line total

**On confirm:** Calls `onConfirm({ uniqueId: dish.id+"-"+Date.now(), dishId: dish.id, name: dish.name, image: dish.image, unitPrice: dish.price + addonsTotal, quantity: qty, spice, addons: selectedAddons, notes })`, then calls `onClose()`.

**Verify:** Opening a dish modal pre-fills image and name; changing qty updates computed price; confirming adds to cart.

---

## Step 20 — Create `components/Cart/CartItem.jsx`

**What to do:** A single row in the cart drawer. Corresponds to the template literal in `updateCartUI()` in `script.js` and `.cart-item-row` CSS.

**File to create:** `habesha-bites/react-app/src/components/Cart/CartItem.jsx`

**Props:**
```js
{
  item: { uniqueId, name, image, unitPrice, quantity, spice, addons, notes },
  onUpdateQty: fn(uniqueId, delta),
  onRemove: fn(uniqueId),
}
```

**Structure** (from `script.js updateCartUI()` template):
- `.cart-item-row` div with `data-uid`
- thumbnail image (`.cart-item-thumb`)
- `.cart-item-details`: `<h4>` name, `<p class="cart-item-meta">` showing spice + addon names + notes
- `.cart-item-qty` with minus/qty/plus/remove buttons
- `.cart-item-price` showing `(unitPrice * quantity).toFixed(2) Birr`

**Verify:** Qty increment/decrement updates the displayed price immediately.

---

## Step 21 — Create `components/Cart/CartDrawer.jsx`

**What to do:** The sliding cart panel. Corresponds to `<aside class="cart-drawer">` in `index.html` and the cart drawer management code in `script.js`.

**File to create:** `habesha-bites/react-app/src/components/Cart/CartDrawer.jsx`

**Props:**
```js
{
  isOpen: Boolean,
  onClose: fn,
}
```

**Reads from:** `CartContext` (items, totalCount, subtotal, deliveryFee, discount, total, appliedPromo, removeItem, updateQuantity, clearCart, applyPromo), `AuthContext` (user), `ToastContext` (showToast).

**Local state:**
```js
const [promoInput, setPromoInput] = useState("");
const [isCheckingOut, setIsCheckingOut] = useState(false);
```

**Structure** (from `index.html` cart drawer):
- `.cart-drawer-overlay` wrapper (click on overlay closes; `body.modal-open` class added when open)
- `.cart-drawer` aside
- `.cart-header`: "Your Order (N items)" + close button
- `.cart-items-body`: empty state OR list of `<CartItem>` components
- `.cart-footer-summary`: promo input row, subtotal/discount/delivery/total summary lines, checkout button

**Promo logic:** calls `CartContext.applyPromo(code)`, which returns `{ ok, message }`. If `ok`, clear input, show success toast. If not, show error toast. This matches `applyPromoCode()` in `script.js`.

**Checkout flow** (from `script.js` `btnProceedCheckout` handler):
```
1. Set isCheckingOut = true; button shows spinner
2. Build orderPayload (same shape as script.js)
3. Call ordersApi.createOrder(payload)
4. On success OR on API error: generate fallback order number ET-XXXX
5. Mirror to localStorage habeshabites_admin_orders (prepend)
6. showToast("🎉 Order placed! Order #...")
7. clearCart()
8. onClose()
9. Set isCheckingOut = false
```

**Delivery fee rule:** 50 Birr; FREE if subtotal > 500 Birr (from `script.js updateCartUI()`).

**Verify:** Placing an order clears the cart, shows toast, and writes to `localStorage.habeshabites_admin_orders`.

---

## Step 22 — Create `pages/HomePage.jsx`

**What to do:** The main landing page. Corresponds to `index.html` body content (all `<main>` sections).

**File to create:** `habesha-bites/react-app/src/pages/HomePage.jsx`

**Local state:**
```js
const [isDishModalOpen, setDishModalOpen] = useState(false);
const [activeDish, setActiveDish] = useState(null);
const [deliveryCity, setDeliveryCity] = useState("Addis Ababa, Ethiopia");
```

**Reads from:** `useMenu()` (menuData, loading), `CartContext` (addItem, quickAdd), `ToastContext` (showToast).

**Sections to render** (each as a named sub-component or JSX block within HomePage):

### 1. Hero section (`<section class="hero-section" id="home">`)
Corresponds to section 2 in `index.html`.
- `.hero-bg-layer` with `<img src="/images/hero-clean-bg.jpg" …>` (note: leading `/` — served from `publicDir`)
- `.hero-content-layer` with pill badge, SVG accent sparks, headline (DM Serif + Satisfy fonts), subtitle, CTA button
- CTA `href="#explore"` scrolls to menu section

### 2. Restaurants section (`id="restaurants"`)
Corresponds to section 3 in `index.html`.
- Section header + search bar (cosmetic only — no live restaurant API)
- `.restaurants-grid` with 4 static `<RestaurantCard>` articles (Olive & Thyme, Zest Kitchen, Pizza Locale, Sushi Kai) using Unsplash images from `index.html`

### 3. Explore menu section (`id="explore"`)
Renders `<MenuGrid menuData={menuData} onQuickAdd={handleQuickAdd} onCustomize={handleCustomize} />`

### 4. Reviews + Refer & Earn section (`id="about-us"`)
Corresponds to section 9 in `index.html`.
- `.reviews-grid` with `.testimonials-row` (3 review cards: Sophia M., James T., Ava L.)
- `.refer-card` with "Invite Now" button that calls `showToast("📤 Invite link copied!", "success")`

### 5. Deals section (`id="offers"`)
Corresponds to section 10 in `index.html`.
- 3 `.deal-banner-card` elements (deal-dark WELCOME20, deal-light FREESHIP, deal-black WEEKEND30)
- Click handler copies code and shows toast: `showToast("📋 Code "${code}" copied! Paste it in cart to apply.", "info")`

**DishModal:** Renders `<DishModal dish={activeDish} onClose={…} onConfirm={handleConfirmAdd} />` at the bottom of the JSX.

**handleConfirmAdd(cartItem):** calls `CartContext.addItem` with the cartItem assembled by `DishModal`.

**Verify:** `npm run dev` → `/` renders all 5 sections; clicking "Add" on a food card shows a toast; cart badge increments.

---

## Step 23 — Create `pages/LoginPage.jsx`

**What to do:** The auth page. Corresponds to `login.html` — the split-panel layout with left promo and right form.

**File to create:** `habesha-bites/react-app/src/pages/LoginPage.jsx`

**Local state:**
```js
const [activeTab, setActiveTab] = useState("login"); // "login" | "register"
const [loginForm, setLoginForm] = useState({ email: "", password: "" });
const [registerForm, setRegisterForm] = useState({ name: "", email: "", password: "", phone: "" });
const [showPassword, setShowPassword] = useState(false);
const [isLoading, setLoading] = useState(false);
const [error, setError] = useState("");
const [passwordStrength, setPasswordStrength] = useState(0); // 0-4
```

**Reads from:** `AuthContext` (login, register, user), `useNavigate` from react-router-dom.

**Redirect:** If `user` is already set, `useNavigate` to `/profile`.

**Left promo panel** (`.auth-promo-panel`):
- Brand link to `/`
- Pill tag, three-line headline with Satisfy script font, underline arc SVG, description with orange vertical bar
- Hero image: `/images/delivery-hero-with-shadow.png`
- Three feature highlights row (20-35 Min / Live Tracking / 100% Fresh)
- SVG decorative elements (burger doodle, bottom wave gradients) — copy SVG markup from `login.html`

**Right form panel** (`.auth-form-panel`):
- S-curve SVG divider (copy from `login.html`)
- Back-to-home link: `<Link to="/">`
- Segmented `.auth-switcher` with Login / Register tab buttons
- Login form (`.auth-form` active when `activeTab==="login"`): email + password fields with icons, show/hide password toggle, Remember Me + Forgot Password row, submit button, divider, 2 social auth buttons (Google, Apple — cosmetic only)
- Register form (`.auth-form` active when `activeTab==="register"`): Full Name, Email, Password (with strength bar), Phone fields, submit button

**Password strength** (from `login.html` inline script pattern):
Check length, uppercase, digit, special char → 0-4 strength; display colored bar + label text.

**Form submit — login:**
1. `setLoading(true)`, `setError("")`
2. Call `AuthContext.login(email, password)`
3. On success: `showToast("Welcome back!", "success")`, navigate to `/`
4. On error: `setError(err.message)`, `setLoading(false)`

**Form submit — register:**
1. Same pattern, calls `AuthContext.register(...)`
2. On success: switch to login tab, show success toast

**CSS:** imports `../styles/login.css`

**Verify:** `npm run dev` → `/login` renders split layout; tabbing between Login/Register works; submitting with empty fields shows browser validation.

---

## Step 24 — Create `pages/ProfilePage.jsx`

**What to do:** User profile + order history. Corresponds to `profile.html`.

**File to create:** `habesha-bites/react-app/src/pages/ProfilePage.jsx`

**Reads from:** `AuthContext` (user, loadMe, profileStats), `useOrders(user?.id)`.

**Redirect:** If `!user`, navigate to `/login`.

**On mount:** Calls `AuthContext.loadMe()` to fetch fresh stats.

**Sections:**

### Profile hero card
- `.profile-cover` gradient bar + dot pattern
- `.profile-header-content` with avatar, name (with verified badge icon), email+city+phone, action buttons (Edit Profile, Track Order)
- Stats row: Total Orders, Addresses Saved, Favorite Dishes (from `profileStats`)

### Tab navigation
Tabs: Overview, Order History, Saved Addresses, Rewards
Local state: `const [activeTab, setActiveTab] = useState("overview")`

### Overview tab
- Active order card (simulated tracking with 4 steps from `profile.html`) — the tracking animation state machine from `script.js simulateLiveTracking()` is reproduced here: `useState` for current step, `useEffect` with `setInterval` or chained `setTimeout`
- Recommended dishes from menu (3 items)

### Order History tab
- Table/list of orders from `useOrders()`; shows order number, date, items, total, status badge

### Saved Addresses tab
- Static placeholder cards (from `profile.html`) — Add address button

### Rewards tab
- Points balance, tier badge (from `profile.html` Rewards section)

**CSS:** imports `../styles/profile.css`

**Verify:** `/profile` renders; order history table shows localStorage orders.

---

## Step 25 — Create `pages/AdminPage.jsx`

**What to do:** Admin dashboard. Corresponds to `admin.html` + `admin.js`. This is the most complex page — it encapsulates the full admin SPA inside the React app.

**File to create:** `habesha-bites/react-app/src/pages/AdminPage.jsx`

**Local state:**
```js
const [activeSection, setActiveSection] = useState("dashboard"); // dashboard|orders|menu|customers
const [adminData, setAdminData] = useState({
  stats: { total_revenue:0, today_revenue:0, total_orders:0, active_orders:0,
           delivered_orders:0, total_menu_items:0, available_menu_items:0, total_customers:0 },
  orders: [],
  menu: [],
  customers: [],
});
const [orderFilter, setOrderFilter] = useState("all"); // status filter
const [orderSearch, setOrderSearch] = useState("");
const [menuCuisine, setMenuCuisine] = useState("all");
const [menuSearch, setMenuSearch] = useState("");
const [customerSearch, setCustomerSearch] = useState("");
const [dishModalOpen, setDishModalOpen] = useState(false);
const [editingDish, setEditingDish] = useState(null); // null = new dish
const [orderDetailModal, setOrderDetailModal] = useState(null);
const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);
const [isLoading, setLoading] = useState(false);
```

**Reads from:** `AuthContext` (user), `ToastContext` (showToast).

**Auth guard:** On mount check `user?.role === "admin"`. If not, `confirm("Demo admin?")` → set demo user in AuthContext; else navigate to `/login`. (Match `admin.js` `verifyAdminAccess()`.)

**Data loading on mount** (`loadAllAdminData()` from `admin.js`):
1. Try all 4 admin API calls in parallel (`Promise.allSettled`).
2. For each that succeeds, merge into `adminData`.
3. For orders: **merge** API orders with `localStorage.habeshabites_admin_orders` (dedup by `order_number`).
4. If all API calls fail (backend offline), fall back to `loadLocalDemoData()` (same demo data as `admin.js`).
5. Compute stats from local orders if API stats unavailable.

**Left sidebar** (`.admin-sidebar`):
- Brand logo (food icon + "HabeshaBites Admin" badge)
- 4 nav buttons: Dashboard, Orders (with pending badge), Menu, Customers
- User info row at bottom (avatar initial + name + logout button)
- Mobile: hidden by default, `show` class toggled

**Top header bar** (`.admin-header`):
- Mobile sidebar toggle
- Dynamic title/subtitle (changes by active section)
- Action buttons: Refresh, Add Dish (shown only on menu section)

**Main content area** (`.admin-main`): one `<section>` per tab, only active one is visible.

---

### Dashboard section (`id="dashboardSection"`)
Corresponds to the KPI cards + recent orders table in `admin.html`.

KPI cards (4 total, from `admin.js renderKPIs()`):
1. Total Revenue (`total_revenue.toFixed(2) Birr`) + sub: today's revenue
2. Total Orders (`total_orders`) + sub: delivered count
3. Active Orders (`active_orders`)
4. Menu Items (`total_menu_items`) + sub: available count

Live kitchen activity row (3 stat chips): Preparing / Out for Delivery / Total Customers

Recent orders table (last 5): columns Order #, Customer, Items, Total, Status, Actions

---

### Orders section (`id="ordersSection"`)
Corresponds to live orders table in `admin.js renderOrders()`.

- Status filter tabs (All / Pending / Preparing / On the Way / Delivered / Cancelled) with count badges
- Search input (by order number, customer name, phone)
- Orders table: columns Order # + time, Customer + phone, Delivery address, Items summary, Total + payment, Status dropdown, View receipt button
- Status dropdown `onChange` calls `adminApi.updateOrderStatus()` and updates local state; falls back to localStorage update if API offline

**Order detail modal:** Shows full receipt with line items. Triggered by view button.

---

### Menu section (`id="menuSection"`)
Corresponds to `admin.js renderMenu()`.

- Cuisine filter tabs (All + each unique category)
- Search input
- `.menu-grid-admin` with `.menu-card-admin` cards (image, category tag, price tag, name, description, available toggle, edit/delete buttons)

**Add/Edit Dish modal:** A form modal with fields: Name, Category (select), Price, Image URL, Description, Available toggle. Maps to `dishForm` in `admin.html`. On submit: calls `adminApi.saveDish()` or updates localStorage; on success updates `adminData.menu` and closes modal.

**Delete:** `confirm()` → `adminApi.deleteDish(id)` → remove from local state.

**Toggle availability:** calls `adminApi.toggleDish(id, available)` → update local state + localStorage.

---

### Customers section (`id="customersSection"`)
Corresponds to `admin.js renderCustomers()`.

- Customer count badge
- Search input (name, email, phone)
- Table: columns Name (with avatar initial), Email, Phone, City, Orders, Total Spent, Joined Date

---

**CSS:** imports `../styles/admin.css`

**Verify:** `/admin` loads; confirms demo admin; dashboard KPIs populate from localStorage demo data; order status dropdown changes persist.

---

## Step 26 — Create `pages/NotFoundPage.jsx`

**What to do:** A simple 404 fallback.

**File to create:** `habesha-bites/react-app/src/pages/NotFoundPage.jsx`

Render: centered message "404 — Page Not Found" with a link back to `/`. Style inline or use `.container`.

**Verify:** Visiting `/anything-nonexistent` shows the 404 page.

---

## Step 27 — Create `src/App.jsx` (router + provider tree)

**What to do:** Wire together all contexts and routes. Replaces the generated `App.jsx`.

**File to modify:** `habesha-bites/react-app/src/App.jsx`

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider }  from './context/CartContext';
import { AuthProvider }  from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Toast             from './components/UI/Toast';
import Header            from './components/Layout/Header';
import Footer            from './components/Layout/Footer';
import CartDrawer        from './components/Cart/CartDrawer';

import HomePage     from './pages/HomePage';
import LoginPage    from './pages/LoginPage';
import ProfilePage  from './pages/ProfilePage';
import AdminPage    from './pages/AdminPage';
import NotFoundPage from './pages/NotFoundPage';
import './styles/app.css';

export default function App() {
  const [isCartOpen, setCartOpen] = useState(false);

  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ToastProvider>
            {/* Header is shown on all pages except /login and /admin */}
            <ConditionalLayout isCartOpen={isCartOpen} setCartOpen={setCartOpen}>
              <Routes>
                <Route path="/"        element={<HomePage />} />
                <Route path="/login"   element={<LoginPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/admin"   element={<AdminPage />} />
                <Route path="*"        element={<NotFoundPage />} />
              </Routes>
            </ConditionalLayout>
            <Toast />
          </ToastProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
```

**ConditionalLayout:** A helper component inside `App.jsx` that uses `useLocation()` to conditionally render `<Header>` and `<Footer>`:
- `/login` → no Header, no Footer (full-screen auth layout)
- `/admin` → no Header, no Footer (admin has its own sidebar)
- All other routes → Header + Footer + CartDrawer

**CartDrawer wiring:** `<Header>` receives `onCartOpen={() => setCartOpen(true)}`; `<CartDrawer isOpen={isCartOpen} onClose={() => setCartOpen(false)} />` is rendered inside ConditionalLayout for non-admin, non-login routes.

**Verify:** `npm run dev` — navigating between `/`, `/login`, `/profile`, `/admin` renders correct layout; Header and Footer absent on `/login` and `/admin`.

---

## Step 28 — Final integration check and build

**What to do:** Run the full production build and fix any import errors, missing prop types, or unresolved CSS variables.

**Command:**
```bash
cd "c:\Users\hp\Desktop\restorant ordering\habesha-bites\react-app"
npm run build
```

**Expected outcome:** `dist/` directory is created with no build errors. Warnings about unused variables are acceptable; errors are not.

**Then run dev server and manual smoke tests:**
```bash
npm run dev
```
Checklist:
- [ ] `/` — hero loads, food cards appear from API or localStorage, cart badge increments on Add
- [ ] Deal banner click → promo code copied toast
- [ ] Location pill click → modal with 4 cities; selecting updates pill text
- [ ] Cart drawer opens; promo code WELCOME20 applies 20% discount; checkout creates order in `localStorage.habeshabites_admin_orders`
- [ ] `/login` — split layout renders; tab switch works; login/register form submits
- [ ] `/profile` — redirects to `/login` when not authenticated
- [ ] `/admin` — demo admin confirm; dashboard KPIs show; order status dropdown updates
- [ ] `/nonexistent` → 404 page

---

## File tree summary

```
habesha-bites/react-app/
├── index.html                     (Step 3)
├── vite.config.js                 (Step 2)
├── package.json
└── src/
    ├── main.jsx                   (Step 5)
    ├── App.jsx                    (Step 27)
    ├── index.css                  (Step 4 — :root tokens + reset)
    ├── styles/
    │   ├── app.css                (Step 9 — component CSS from style.css)
    │   ├── admin.css              (Step 9 — verbatim from admin.css)
    │   ├── login.css              (Step 9 — from login.html <style> block)
    │   └── profile.css            (Step 9 — from profile.html <style> block)
    ├── api/
    │   ├── menuApi.js             (Step 6)
    │   ├── authApi.js             (Step 6)
    │   ├── ordersApi.js           (Step 6)
    │   └── adminApi.js            (Step 6)
    ├── context/
    │   ├── CartContext.jsx        (Step 7)
    │   ├── AuthContext.jsx        (Step 8)
    │   └── ToastContext.jsx       (Step 12)
    ├── hooks/
    │   ├── useMenu.js             (Step 10)
    │   └── useOrders.js           (Step 11)
    ├── components/
    │   ├── Layout/
    │   │   ├── Header.jsx         (Step 15)
    │   │   └── Footer.jsx         (Step 16)
    │   ├── Menu/
    │   │   ├── FoodCard.jsx       (Step 17)
    │   │   ├── MenuGrid.jsx       (Step 18)
    │   │   └── DishModal.jsx      (Step 19)
    │   ├── Cart/
    │   │   ├── CartItem.jsx       (Step 20)
    │   │   └── CartDrawer.jsx     (Step 21)
    │   └── UI/
    │       ├── Toast.jsx          (Step 12)
    │       ├── LocationModal.jsx  (Step 13)
    │       └── StarRating.jsx     (Step 14)
    └── pages/
        ├── HomePage.jsx           (Step 22)
        ├── LoginPage.jsx          (Step 23)
        ├── ProfilePage.jsx        (Step 24)
        ├── AdminPage.jsx          (Step 25)
        └── NotFoundPage.jsx       (Step 26)
```

---

## Dependency order

Steps 1-5 (scaffold + config + base CSS) must be done before any component work.
Steps 6-11 (API + contexts + hooks) must be done before the components and pages that consume them.
Steps 12-21 (UI atoms + layout + menus + cart) must be done before the pages.
Step 27 (App.jsx router) depends on all pages existing.
Step 28 (build check) is last.

Steps 15 and 16 (Header/Footer) depend on Steps 7 (CartContext) and 8 (AuthContext).
Step 21 (CartDrawer) depends on Steps 7, 8, 12, 20.
Step 22 (HomePage) depends on Steps 10, 17, 18, 19.
Step 23 (LoginPage) depends on Step 8.
Step 24 (ProfilePage) depends on Steps 8, 11.
Step 25 (AdminPage) depends on Step 6 (adminApi).

---

## Assumptions made

1. **No TypeScript.** Plain `.jsx`/`.js` throughout — the existing codebase is vanilla JS and the Vite template uses `--template react` (not `--template react-ts`).
2. **CSS modules not used.** Existing CSS relies on global class names across all components. Switching to CSS modules would require renaming hundreds of selectors. All style files are plain `.css` imported globally or at the page level.
3. **No test framework added.** The original project has no tests. Adding a test suite is out of scope for this migration.
4. **PHP backend unchanged.** The `api/` directory is not touched. Vite dev server proxies `/api` to `localhost`.
5. **Admin auth guard stays soft.** `admin.js` uses `confirm()` for demo mode; the React version replicates this exact UX so the app remains usable without a running PHP session.
6. **`publicDir: resolve(__dirname, '..')` works because `habesha-bites/images/` already exists.** No files need to be copied; Vite serves them from the parent directory during dev. For production deployment, the `dist/` output would need to be served alongside the existing PHP files.
7. **`deliveryFee` is 50 Birr; free above 500 Birr.** This is taken from `script.js updateCartUI()` (`const deliveryFee = subtotal > 0 ? 50.00 : 0` and `subtotal > 500 ? "FREE"`).
