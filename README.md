# DeskCraft Studio — Mini E-Commerce App
**InternCircle | Fullstack Web Development | Project 05**

An interactive, responsive e-commerce storefront driven by a JavaScript product catalog, persistent `localStorage` shopping cart, INR currency formatting, and a native `<dialog>` checkout preview.

---

## 📁 Project Structure

```text
mini-ecommerce-app/
├── index.html               # Semantic storefront, cart table & <dialog> checkout preview
├── style.css                # Responsive CSS Grid, card-style mobile table & modal styles
├── script.js                # Product array, cart state, reduce totals & localStorage logic
├── README.md                # Project documentation & InternCircle submission notes
└── images/                  # Lightweight custom SVG illustrations for all 10 products
```

---

## ✅ InternCircle Project 05 Checklist

- **Dynamic Item Rendering**: All 16 products across 4 sectors (4 each in Stationery, Desk Setup, Tech Gear, and Lifestyle) are rendered dynamically from `const products = [...]` with `id`, `name`, `price` (numeric), `category`, `rating`, `image`, and `imageText` (no hand-written product HTML).
- **Cart State by Product ID**: Managed via `addToCart(id)`, `changeQuantity(id, delta)`, and `removeItem(id)` using product ID lookups (`findProductById`) rather than array positions.
- **Totals & Rules via `Array.reduce`**: Computes `itemCount`, `subtotal`, automatic 10% bundle discount (`subtotal >= 1500`), delivery fee (`₹40` below `₹500`, `FREE` at `₹500+`), and formats amounts with `toLocaleString("en-IN", { style: "currency", currency: "INR" })`.
- **Cart Table & Empty State**: Semantic `<table>` with `-`/`+` quantity controls, line totals, remove buttons, and a friendly empty-cart view.
- **Demo Checkout Preview**: Native `<dialog>` summarizing the order with a clear non-payment demonstration banner and zero card/payment fields.
- **Persistence & Responsiveness**: Persists cart state in `localStorage` (`"cart"` key) across page reloads and adapts cleanly to mobile, tablet, and desktop screens.

---

## 📝 Submission Note (Ready for InternCircle Dashboard)

> **Option Chosen & How Totals Are Calculated:**  
> *"I chose the **Mini E-Commerce App** option ('DeskCraft Studio'). All 16 catalog items across 4 sectors are stored as JavaScript objects with numeric prices and rendered dynamically into the DOM. The shopping cart is stored as a dictionary keyed by product `id` and persisted in `localStorage`.*
>
> *Totals are calculated using `Object.keys(cart).reduce(...)` by looking up each item by its product `id` (`products.find(x => x.id === Number(id))`) and summing `price * quantity` for the subtotal. Two business rules are then applied: a **₹40 delivery fee** is added if `subtotal > 0 && subtotal < 500` (free delivery at ₹500+), and an automatic **10% bundle discount** (`Math.round(subtotal * 0.10)`) is subtracted for subtotals of ₹1,500 or more. Finally, `grandTotal = subtotal - discount + delivery` is formatted only on display using `toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`, and the `<dialog>` checkout preview clearly states it is a non-payment demonstration."*
