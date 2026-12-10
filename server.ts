import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pg from "pg";
import { prisma } from "./lib/prisma.js";

const app = express();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

////////register
app.post("/auth/register", async (req, res) => {
  try {
    const body = req.body;

    if (!body.name || !body.email || !body.password) {
      return res.status(400).json({
        error: "Name, email and password are required",
      });
    }

    const exists = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (exists) {
      return res.status(400).json({ error: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(body.password, 10);

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    res.status(201).json(user);
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

/////login
app.post("/auth/login", async (req, res) => {
  try {
    const body = req.body;

    if (!body.email || !body.password) {
      return res.status(400).json({
        error: "Email and password are required",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const passwordIsCorrect = await bcrypt.compare(
      body.password,
      user.password,
    );

    if (!passwordIsCorrect) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: "JWT_SECRET is missing in .env" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

//////get products
app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM "Product" WHERE stock > 0',
    );

    res.json(result.rows);
  } catch (error) {
    console.error("GET PRODUCTS ERROR:", error);
    res.status(500).json({ error: "Could not load products" });
  }
});

//////create order
app.post("/api/orders", async (req, res) => {
  try {
    const body = req.body;

    if (!body.email || !body.email.includes("@")) {
      return res.status(400).json({ error: "A valid email is required" });
    }

    if (!body.items || body.items.length === 0) {
      return res.status(400).json({ error: "Your bag is empty" });
    }

    let total = 0;
    const orderItems = [];

    for (const item of body.items) {
      const product = await prisma.product.findUnique({
        where: { id: Number(item.productId) },
      });

      if (!product) {
        return res.status(400).json({ error: "Product not found" });
      }

      if (item.quantity < 1 || item.quantity > product.stock) {
        return res.status(400).json({ error: "Not enough products in stock" });
      }

      const price = Number(product.price);
      total = total + price * item.quantity;

      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        price,
      });
    }

    const order = await prisma.order.create({
      data: {
        email: body.email,
        total: total.toFixed(2),
      },
    });

    for (const item of orderItems) {
      await prisma.orderItem.create({
        data: {
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        },
      });

      await pool.query(
        'UPDATE "Product" SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.productId],
      );
    }

    res.status(201).json({
      id: order.id,
      total: Number(order.total),
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    res.status(500).json({ error: "Could not place your order" });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
