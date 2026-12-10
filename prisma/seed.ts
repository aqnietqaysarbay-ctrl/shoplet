import "dotenv/config";
import { prisma } from "../lib/prisma.js";

const products = [
  {
    sku: "GOOD-MORNING-MUG",
    name: "Good Morning Mug",
    description: "A handmade ceramic mug for slow mornings.",
    price: "28.00",
    emoji: "☕",
    stock: 18,
  },
  {
    sku: "SUNDAY-CANDLE",
    name: "Sunday Candle",
    description: "Soft citrus and cedar, poured by hand.",
    price: "34.00",
    emoji: "🕯️",
    stock: 24,
  },
  {
    sku: "LITTLE-NOTEBOOK",
    name: "Little Notebook",
    description: "A pocket-sized place for big ideas.",
    price: "16.00",
    emoji: "📓",
    stock: 30,
  },
];

for (const product of products) {
  await prisma.product.upsert({
    where: { sku: product.sku },
    update: product,
    create: product,
  });
}

console.log("Demo products are ready.");
await prisma.$disconnect();
