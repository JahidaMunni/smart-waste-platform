import mongoose from "mongoose";
import dotenv from "dotenv";
import Category from "./models/Category.js";
import ServiceArea from "./models/ServiceArea.js";

dotenv.config();

const categories = [
  {
    name: "Plastic",
    description: "Clean bottles, containers, and recyclable packaging.",
    pricePerKg: 25,
    image: "https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=800&q=80",
    examples: ["PET bottles", "Food containers", "HDPE jugs"],
    isActive: true,
  },
  {
    name: "Paper & Cardboard",
    description: "Dry newspapers, books, cartons, and office paper.",
    pricePerKg: 15,
    image: "/categories/paperandcardboard.jpeg",
    examples: ["Cardboard boxes", "Newspapers", "Notebooks"],
    isActive: true,
  },
  {
    name: "Glass & Metal",
    description: "Glass jars, aluminum cans, and scrap metal items.",
    pricePerKg: 35,
    image: "/categories/glassandmetalwaste.webp",
    examples: ["Glass bottles", "Soda cans", "Tin tins"],
    isActive: true,
  },
  {
    name: "Organic Waste",
    description: "Kitchen scraps, fruit peels, and compostable yard waste.",
    pricePerKg: 10,
    image: "/categories/organic-waste.jpeg",
    examples: ["Vegetable peels", "Leftover food", "Leaves"],
    isActive: true,
  },
];

const areas = [
  { name: "Uttara, Dhaka", isActive: true },
  { name: "Mirpur, Dhaka", isActive: true },
  { name: "Dhanmondi, Dhaka", isActive: true },
  { name: "Gulshan, Dhaka", isActive: true },
];

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const cat of categories) {
      await Category.updateOne(
        { name: cat.name },
        {
          $set: {
            description: cat.description,
            pricePerKg: cat.pricePerKg,
            image: cat.image,
            examples: cat.examples,
            isActive: cat.isActive,
          },
        },
        { upsert: true }
      );
    }

    for (const area of areas) {
      await ServiceArea.updateOne(
        { name: area.name },
        { $set: { isActive: area.isActive } },
        { upsert: true }
      );
    }

    console.log("Updated categories and service areas successfully.");
  } catch (err) {
    console.error("Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

run();
