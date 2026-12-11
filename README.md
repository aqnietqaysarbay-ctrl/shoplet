# Shoplet storefront

A beginner-friendly full stack store made with TypeScript, Express, PostgreSQL, Prisma, Zod, HTML, and CSS.

## What it does

- Shows products from PostgreSQL
- Adds products to a shopping bag in the browser
- Saves orders and takes the products out of stock in one transaction
- Customer accounts: create an account, log in, see your orders (`account.html`)
- Admin page: see all orders and change their status (`admin.html`)

## Run it

You need Node.js and PostgreSQL.

1. Create a PostgreSQL database named `shopify_demo`.
2. Run `npm install`.
3. Create a `.env` file with these three lines (use your own values):

   ```sh
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/shopify_demo"
   JWT_SECRET="a-long-random-text"
   PORT=3000
   ```
4. Set up the database and demo products:

   ```sh
   npm run db:push
   npm run db:generate
   npm run db:seed
   ```

5. Run `npm run dev` and open `http://localhost:3000`.

To make an account an admin, register on the site first, then run:

```sh
npm run make-admin -- you@example.com
```

## API

| Method | Path | What it does |
| --- | --- | --- |
| POST | `/auth/register` | Create an account (`name`, `email`, `password` min 8) |
| POST | `/auth/login` | Log in, returns a JWT token |
| GET | `/auth/me` | The logged in user (needs `Authorization: Bearer <token>`) |
| GET | `/api/products` | Products that are in stock |
| POST | `/api/orders` | Place an order. Prices come from the database. With a token the order is saved to the account |
| GET | `/api/my-orders` | Orders of the logged in user |
| GET | `/api/admin/orders` | All orders (admins only) |
| PUT | `/api/admin/orders/:id/status` | Change status: `new`, `shipped`, `delivered`, `cancelled` (admins only) |

## Files

- `server.ts` – the Express server and all endpoints
- `prisma/schema.prisma` – the database tables
- `prisma/seed.ts` – demo products
- `scripts/make-admin.ts` – gives an account the admin role
- `client/*.ts` – browser code, built into `public/*.js` with `tsc -p tsconfig.frontend.json`
- `public/` – the pages: `index.html` (store), `account.html`, `admin.html`

On GitHub Pages there is no server, so `client/shared.ts` sends the requests to the live server on Render.
