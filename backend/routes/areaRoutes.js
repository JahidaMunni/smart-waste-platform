import express from "express";
import ServiceArea from "../models/ServiceArea.js";
import { verifyToken, allowRoles } from "../middleware/auth.js";

const router = express.Router();

// Public: active areas only
router.get("/", async (req, res) => {
  try {
    const areas = await ServiceArea.find({ isActive: true }).sort({ name: 1 });
    res.json({ areas });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch service areas", error: err.message });
  }
});

// Admin: all areas
router.get("/all", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const areas = await ServiceArea.find().sort({ createdAt: -1 });
    res.json({ areas });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch all areas", error: err.message });
  }
});

// Admin: create area
router.post("/", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const { name, cityOrDistrict, description, isActive } = req.body;
    if (!name || !cityOrDistrict) {
      return res.status(400).json({ message: "Area name and cityOrDistrict are required" });
    }

    const area = await ServiceArea.create({
      name: name.trim(),
      cityOrDistrict: cityOrDistrict.trim(),
      description: (description || "").trim(),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({ message: "Service area created", area });
  } catch (err) {
    res.status(400).json({ message: "Failed to create area", error: err.message });
  }
});

// Admin: update area
router.put("/:id", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const updated = await ServiceArea.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: "Service area not found" });
    res.json({ message: "Service area updated", area: updated });
  } catch (err) {
    res.status(400).json({ message: "Failed to update area", error: err.message });
  }
});

// Admin: delete area
router.delete("/:id", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const deleted = await ServiceArea.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Service area not found" });
    res.json({ message: "Service area deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete area", error: err.message });
  }
});

export default router;
