# BlossomGifts: Online Flowers & Gifts (UI/UX Prototype)

A front-end prototype built with plain HTML, CSS and JavaScript. Open `index.html` in a browser. There is no server or build step.
All data is kept in the browser's `localStorage`, so the products you add, the prices you change, the orders you place and the status updates you make are still there after you reload the page.

## Pages

| File | Who | What it covers |
|---|---|---|
| `index.html` | Public | Home page. **All categories, most popular first**, each showing **all of its subcategories**. Also: shop by occasion, recipient and price; bestsellers; the loyalty programme |
| `shop.html` | Public | Product listing with filters (category › subcategory, occasion, recipient, price), sorting, search and active-filter chips |
| `product.html` | Public | Product details: photos, size options, personalisation, pincode check, **delivery date (up to 90 days ahead)** and **time slot** |
| `checkout.html` | Customer | Recipient address, date and time slot, gift message, email/SMS opt-in, coupons, automatic loyalty discount, payment (card, UPI, net banking, COD). The confirmation shows a preview of the **email and SMS** |
| `login.html` | All | Sign in, register and admin tabs |
| `account.html` | Customer | **Live order tracking**, scheduled deliveries (reschedule/cancel), email & SMS inbox, rewards, profile |
| `admin.html` | Admin | Dashboard, **add products**, **remove products**, **edit prices inline or in bulk**, manage categories and subcategories, update order status, **view details of every customer who checked out** (CSV export) |

## Demo logins

| Role | Username / Email | Password |
|---|---|---|
| Customer | `priya@mail.com` | `user123` |
| Admin | `admin` | `admin123` |

Use **Reset demo data** on the login page or in the admin sidebar to restore the sample data.

## Notes
- Category order is calculated from units sold, so the home page and menu re-rank themselves as orders come in.
- Orders due today move forward one tracking stage about every 40 seconds while `account.html` is open, so you can watch them update.
- Coupons: `BLOOM10`, `FIRSTGIFT`, `LOVE20`. Loyalty tiers: Bud → Blossom (5%) → Bouquet (10%).
- Product photos come from Unsplash. When you are offline, a placeholder is shown instead.

```
css/style.css   design system (colour tokens, components, responsive layout)
js/core.js      icons, seed data, store, session, cart, shared header/footer, modal/toast
*.html          pages; each page's own logic is inline at the bottom
```
