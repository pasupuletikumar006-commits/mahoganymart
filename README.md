# Mahogany Mart — full-stack e-commerce starter

A responsive brown / black / white storefront with a Node.js + Express backend.

## Files
- `index.html` — storefront, cart drawer, sign-in/register, checkout and orders UI
- `style.css` — responsive visual design
- `app.js` — frontend logic and API calls
- `server.js` — REST API, registration/login, stock validation and order creation
- `package.json` — Node dependencies
- `data.json` — created automatically on first server start

## Run locally
1. Install Node.js (18 or newer).
2. Extract this project ZIP and open a terminal in the project folder.
3. Run `npm install`.
4. Run `npm start`.
5. Open http://localhost:3000

The backend creates `data.json` automatically and seeds sample products.

## Included features
- Product listing, category search, text search, sorting and price/stock filters
- Responsive product cards and wishlist visual toggle
- Cart add/remove/quantity controls with persistent browser cart
- Customer registration and sign-in
- Checkout with address and contact validation
- Server-side stock checks and order creation
- Order history for the signed-in email
- Newsletter demo interaction
- Optional admin product-create endpoint (see below)

## Optional admin product creation
Set an admin key before starting the server:
- macOS/Linux: `ADMIN_KEY=my-secret npm start`
- PowerShell: `$env:ADMIN_KEY="my-secret"; npm start`

POST JSON to `/api/admin/products` with header `x-admin-key: my-secret`.
Example body:
`{"name":"New product","category":"Home","price":799,"image":"https://example.com/item.jpg","stock":10}`

## Important demo limitations
This is a learning / workshop starter, not a production Amazon or Flipkart replacement. Authentication is intentionally simplified for local demonstration; it does not issue secure sessions or JWTs. Before public deployment, use a database, salted password hashing (bcrypt/Argon2), secure session cookies, CSRF protection, rate limiting, input validation, HTTPS, secrets management, admin role authorization, privacy/returns policies, and automated tests. Online payment is a non-charging demo option; no real payment gateway is connected. Product images are loaded from Unsplash URLs and require internet access.
