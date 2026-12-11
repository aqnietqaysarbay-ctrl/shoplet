import "dotenv/config";
import { prisma } from "../lib/prisma.js";

const products = [
  {
    sku: "GOOD-MORNING-MUG",
    name: "Good Morning Mug",
    description: "A handmade ceramic mug for slow mornings.",
    price: "28.00",
    imageUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1000&q=80",
    emoji: "☕",
    stock: 18,
  },
  {
    sku: "SUNDAY-CANDLE",
    name: "Sunday Candle",
    description: "Soft citrus and cedar, poured by hand.",
    price: "34.00",
    imageUrl: "https://images.unsplash.com/photo-1675149467999-471a7d740e14?auto=format&fit=crop&w=1000&q=80",
    emoji: "🕯️",
    stock: 24,
  },
  {
    sku: "LITTLE-NOTEBOOK",
    name: "Little Notebook",
    description: "A pocket-sized place for big ideas.",
    price: "16.00",
    imageUrl: "https://images.unsplash.com/photo-1647559709298-c0e3dcb47092?auto=format&fit=crop&w=1000&q=80",
    emoji: "📓",
    stock: 30,
  },
  {
    sku: "EVERGREEN-BOTTLE",
    name: "Evergreen Bottle",
    description: "A sturdy bottle for everyday adventures.",
    price: "24.00",
    imageUrl: "https://images.unsplash.com/photo-1725730929864-31959a4f1e50?auto=format&fit=crop&w=1000&q=80",
    emoji: "💧",
    stock: 20,
  },
  {
    sku: "CITY-SUNGLASSES",
    name: "City Sunglasses",
    description: "Classic frames for bright days outside.",
    price: "32.00",
    imageUrl: "https://images.unsplash.com/photo-1587310311582-aa7610e90826?auto=format&fit=crop&w=1000&q=80",
    emoji: "🕶️",
    stock: 16,
  },
  {
    sku: "STUDIO-VASE",
    name: "Studio Vase",
    description: "A warm, handmade touch for your table.",
    price: "42.00",
    imageUrl: "https://images.unsplash.com/photo-1572982758354-c097406beae5?auto=format&fit=crop&w=1000&q=80",
    emoji: "🏺",
    stock: 12,
  },
  {
    sku: "EVERYDAY-SNEAKERS",
    name: "Everyday Sneakers",
    description: "An easy pair for wherever the day goes.",
    price: "68.00",
    imageUrl: "https://images.unsplash.com/photo-1687444334081-8ca04ed2a1a3?auto=format&fit=crop&w=1000&q=80",
    emoji: "👟",
    stock: 10,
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
