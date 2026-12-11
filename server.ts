import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import type { Request } from "express";
import { prisma } from "./lib/prisma.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// What the frontend must send for each request
const registerSchema = z.object({
  name: z.string("Name is required").trim().min(1, "Name is required"),
  email: z.email("A valid email is required"),
  password: z.string("Password is required").min(8, "Password must be at least 8 characters"),
});

const loginSchema = z.object({
  email: z.email("A valid email is required"),
  password: z.string("Password is required").min(1, "Password is required"),
});

const orderSchema = z.object({
  email: z.email("A valid email is required"),
  name: z.string().trim().min(1, "Please fill in your shipping details"),
  address: z.string().trim().min(1, "Please fill in your shipping details"),
  city: z.string().trim().min(1, "Please fill in your shipping details"),
  postalCode: z.string().trim().min(1, "Please fill in your shipping details"),
  country: z.string().trim().min(1, "Please fill in your shipping details"),
  items: z
    .array(
      z.object({
        productId: z.number("Product not found").int("Product not found").positive("Product not found"),
        quantity: z
          .number("Quantity must be a number")
          .int("Quantity must be a whole number")
          .min(1, "Quantity must be at least 1")
          .max(99, "Quantity is too big"),
      }),
    )
    .min(1, "Your bag is empty"),
});

const statusSchema = z.object({
  status: z.enum(["new", "shipped", "delivered", "cancelled"], "Status must be new, shipped, delivered or cancelled"),
});

// What is inside our JWT token
const tokenSchema = z.object({
  id: z.number().int(),
});

// Reads "Authorization: Bearer <token>" and returns the user id, or null
function getUserId(req: Request) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  if (!process.env.JWT_SECRET) return null;

  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const result = tokenSchema.safeParse(payload);
    if (!result.success) return null;
    return result.data.id;
  } catch {
    // wrong or expired token
    return null;
  }
}

// The role is always read from the database, never from the token or the frontend
async function isAdmin(userID: number) {
  const user = await prisma.user.findUnique({
    where: { id: userID },
    select: { role: true },
  });

  if (!user) return false;
  return user.role === "admin";
}

// Makes an order ready for JSON: Decimal prices become normal numbers
function orderForJson(order: {
  id: number;
  email: string;
  name: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
  total: { toString(): string };
  status: string;
  createdAt: Date;
  items: { quantity: number; price: { toString(): string }; product: { name: string; imageUrl: string | null } }[];
}) {
  const items = [];
  for (const item of order.items) {
    items.push({
      name: item.product.name,
      imageUrl: item.product.imageUrl,
      quantity: item.quantity,
      price: Number(item.price),
    });
  }

  return {
    id: order.id,
    email: order.email,
    name: order.name,
    address: order.address,
    city: order.city,
    postalCode: order.postalCode,
    country: order.country,
    total: Number(order.total),
    status: order.status,
    createdAt: order.createdAt,
    items: items,
  };
}

// Returns the message of the first Zod problem, or a default message
function firstError(error: z.ZodError, defaultMessage: string) {
  const firstIssue = error.issues[0];
  if (firstIssue) {
    return firstIssue.message;
  }
  return defaultMessage;
}

////////register
app.post("/auth/register", async (req, res) => {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: firstError(result.error, "Name, email and password are required"),
      });
    }

    const body = result.data;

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
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: firstError(result.error, "Email and password are required"),
      });
    }

    const body = result.data;

    const user = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const passwordIsCorrect = await bcrypt.compare(body.password, user.password);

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
        role: user.role,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

//////get current user
app.get("/auth/me", async (req, res) => {
  try {
    const userID = getUserId(req);

    if (!userID) {
      return res.status(401).json({ error: "Please log in" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userID },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
      return res.status(401).json({ error: "Please log in" });
    }

    res.json({ user });
  } catch (error) {
    console.error("ME ERROR:", error);
    res.status(500).json({ error: "Could not load your account" });
  }
});

//////get products
app.get("/api/products", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: { stock: { gt: 0 } },
      orderBy: { id: "asc" },
    });

    // Prisma gives the price as a Decimal, the frontend needs a normal number
    const result = [];
    for (const product of products) {
      result.push({ ...product, price: Number(product.price) });
    }

    res.json(result);
  } catch (error) {
    console.error("GET PRODUCTS ERROR:", error);
    res.status(500).json({ error: "Could not load products" });
  }
});

//////create order
app.post("/api/orders", async (req, res) => {
  try {
    const result = orderSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: firstError(result.error, "Please check your order"),
      });
    }

    const body = result.data;

    // If the customer is logged in, the order is saved to their account.
    // Without a token (or with a wrong one) it is a guest order.
    const userID = getUserId(req);

    // The price always comes from the database, never from the frontend
    let total = 0;
    const orderItems: { productId: number; quantity: number; price: number }[] = [];

    for (const item of body.items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return res.status(400).json({ error: "Product not found" });
      }

      if (item.quantity > product.stock) {
        return res.status(400).json({ error: "Not enough " + product.name + " in stock" });
      }

      const price = Number(product.price);
      total = total + price * item.quantity;

      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: price,
      });
    }

    // $transaction = everything inside happens together, or nothing happens.
    // So we never get an order without stock taken, or stock taken without an order.
    const order = await prisma.$transaction(async (tx) => {
      for (const item of orderItems) {
        // Take the stock only if there is still enough of it
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });

        // Someone else bought it a second ago: cancel the whole order
        if (updated.count === 0) {
          throw new Error("OUT_OF_STOCK");
        }
      }

      return tx.order.create({
        data: {
          email: body.email,
          name: body.name,
          address: body.address,
          city: body.city,
          postalCode: body.postalCode,
          country: body.country,
          total: total.toFixed(2),
          userId: userID,
          items: { create: orderItems },
        },
      });
    });

    res.status(201).json({
      id: order.id,
      total: Number(order.total),
    });
  } catch (error) {
    if (error instanceof Error && error.message === "OUT_OF_STOCK") {
      return res.status(400).json({ error: "Not enough products in stock" });
    }

    console.error("CREATE ORDER ERROR:", error);
    res.status(500).json({ error: "Could not place your order" });
  }
});

//////my orders
app.get("/api/my-orders", async (req, res) => {
  try {
    const userID = getUserId(req);

    if (!userID) {
      return res.status(401).json({ error: "Please log in" });
    }

    const orders = await prisma.order.findMany({
      where: { userId: userID },
      orderBy: { createdAt: "desc" },
      include: { items: { include: { product: true } } },
    });

    const result = [];
    for (const order of orders) {
      result.push(orderForJson(order));
    }

    res.json(result);
  } catch (error) {
    console.error("MY ORDERS ERROR:", error);
    res.status(500).json({ error: "Could not load your orders" });
  }
});

//////admin: all orders
app.get("/api/admin/orders", async (req, res) => {
  try {
    const userID = getUserId(req);

    if (!userID) {
      return res.status(401).json({ error: "Please log in" });
    }

    if (!(await isAdmin(userID))) {
      return res.status(403).json({ error: "Only admins can see this page" });
    }

    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: { include: { product: true } } },
    });

    const result = [];
    for (const order of orders) {
      result.push(orderForJson(order));
    }

    res.json(result);
  } catch (error) {
    console.error("ADMIN ORDERS ERROR:", error);
    res.status(500).json({ error: "Could not load orders" });
  }
});

//////admin: change order status
app.put("/api/admin/orders/:id/status", async (req, res) => {
  try {
    const userID = getUserId(req);

    if (!userID) {
      return res.status(401).json({ error: "Please log in" });
    }

    if (!(await isAdmin(userID))) {
      return res.status(403).json({ error: "Only admins can change orders" });
    }

    const orderID = Number(req.params.id);

    if (!Number.isInteger(orderID) || orderID < 1) {
      return res.status(400).json({ error: "Invalid order id" });
    }

    const result = statusSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: firstError(result.error, "Invalid status"),
      });
    }

    const order = await prisma.order.findUnique({ where: { id: orderID } });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const updated = await prisma.order.update({
      where: { id: orderID },
      data: { status: result.data.status },
    });

    res.json({ id: updated.id, status: updated.status });
  } catch (error) {
    console.error("CHANGE STATUS ERROR:", error);
    res.status(500).json({ error: "Could not change the order" });
  }
});

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log("Server running on port " + port);
});
