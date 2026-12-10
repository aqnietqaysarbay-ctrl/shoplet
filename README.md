# Shopify style storefront

A beginner-friendly full stack store made with TypeScript, Express, PostgreSQL, Prisma, HTML, and CSS.

## What it does

- Shows products from PostgreSQL
- Adds products to a shopping bag in the browser
- Saves orders and updates product stock
- Includes simple register and login routes

## Run it

You need Node.js. PostgreSQL is needed to save orders. Sample products show up even if the database is not connected.

1. Create a PostgreSQL database named `shopify_demo`.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and change the database URL and JWT secret.
4. Set up the database and demo products:

   ```sh
   npm run db:push
   npm run db:generate
   npm run db:seed
   ```

5. Run `npm run dev` and open `http://localhost:3000`.

The main stylesheet is `style.css` in this folder. TypeScript source is in `server.ts`, `client/app.ts`, `lib/prisma.ts`, and `prisma/seed.ts`. The browser file is built from `client/app.ts`.
