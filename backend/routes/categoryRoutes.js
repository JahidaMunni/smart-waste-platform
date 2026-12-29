import express from "express";
import Category from "../models/Category.js";
import { verifyToken, allowRoles } from "../middleware/auth.js";

const router = express.Router();

// Public: active categories only
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch categories", error: err.message });
  }
});

// Admin: all categories (active + inactive)
router.get("/all", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch all categories", error: err.message });
  }
});

// Admin: create category
router.post("/", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const { name, description, image, pricePerKg, examples, isActive } = req.body;
    if (!name || !description || !image || pricePerKg === undefined) {
      return res.status(400).json({ message: "Name, description, image, and pricePerKg are required" });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description.trim(),
      image: image.trim(),
      pricePerKg: Number(pricePerKg),
      examples: Array.isArray(examples) ? examples : [],
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({ message: "Category created", category });
  } catch (err) {
    res.status(400).json({ message: "Failed to create category", error: err.message });
  }
});

// Admin: update category
router.put("/:id", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const updated = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category updated", category: updated });
  } catch (err) {
    res.status(400).json({ message: "Failed to update category", error: err.message });
  }
});

// Admin: delete category
router.delete("/:id", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete category", error: err.message });
  }
});

export default router;
