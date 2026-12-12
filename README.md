# AURELIA — Modern Responsive E-Commerce Website

A complete, responsive, and interactive e-commerce storefront built with **HTML5**, **CSS3**, **Bootstrap 5.3**, and **Vanilla JavaScript**.

## Features

- **Responsive Design & Theme Toggle**: Mobile-first Bootstrap 5.3 layout with full Light / Dark mode toggle persisted via `localStorage`.
- **Interactive Product Catalog**:
  - 12 curated products across 4 collections (*Audio & Tech*, *Workspace*, *Home & Living*, *Carry & Wear*)
  - Real-time category filtering, price range slider, minimum rating filter, and multi-criteria sorting
  - Instant navbar live search dropdown with direct quick-view navigation
- **Product Quick View Modal**: Color finish selector, product specifications, stock availability, quantity stepper, wishlist toggle, and add-to-bag actions.
- **Slide-Over Shopping Bag & Wishlist Drawers**:
  - Free express shipping progress bar ($150 threshold)
  - Quantity controls, item removal, and clear-bag actions
  - Working promo codes (`WELCOME15` for 15% off, `AURELIA20` for 20% off, `FREESHIP` for free express shipping)
  - Persistent Wishlist drawer with one-click *Move to Bag*
- **Multi-Step Checkout & Order History**:
  - Validated shipping and simulated payment steps with automatic card & expiry formatting
  - Order confirmation receipt saved to browser `localStorage` and viewable anytime in **Order History**

## Project Structure

```text
Professional-E-commerce-Website/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   ├── products.js
│   ├── store.js
│   └── app.js
└── assets/
    └── images/
        ├── hero-showcase.svg
        ├── promo-banner.svg
        └── prod-*.svg
```

## Running Locally

Open `index.html` directly in a browser or serve the folder with any static HTTP server:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.
