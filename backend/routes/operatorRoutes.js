import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { verifyToken, allowRoles } from "../middleware/auth.js";

const router = express.Router();

//ALL ROUTES ARE ONLY FOR ADMIN
router.use(verifyToken, allowRoles("ADMIN"));

// WATCH ALL Operator 
router.get("/", async (req, res) => {
  try {
    const operators = await User.find({ role: "OPERATOR" })
      .select("-passwordHash")
      .sort({ createdAt: -1 });
    res.json({ operators });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch operators", error: err.message });
  }
});

// MAKE NEW Operator 
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "Name, email, phone, and temporary password are required" });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(409).json({ message: "Email is already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const operator = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      passwordHash,
      role: "OPERATOR",
      isActive: true,
    });

    res.status(201).json({
      message: "Operator created successfully",
      operator: {
        id: operator._id,
        name: operator.name,
        email: operator.email,
        phone: operator.phone,
        role: operator.role,
        isActive: operator.isActive,
      },
    });
  } catch (err) {
    res.status(400).json({ message: "Failed to create operator", error: err.message });
  }
});

// Operator information and isActive update
router.put("/:id", async (req, res) => {
  try {
    const { name, phone, isActive } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (phone !== undefined) updateData.phone = phone.trim();
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);

    const operator = await User.findOneAndUpdate(
      { _id: req.params.id, role: "OPERATOR" },
      updateData,
      { new: true, runValidators: true }
    ).select("-passwordHash");

    if (!operator) return res.status(404).json({ message: "Operator not found" });
    res.json({ message: "Operator updated", operator });
  } catch (err) {
    res.status(400).json({ message: "Failed to update operator", error: err.message });
  }
});

// Operator delete (is collection record ,will add deactivate logic later)
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await User.findOneAndDelete({ _id: req.params.id, role: "OPERATOR" });
    if (!deleted) return res.status(404).json({ message: "Operator not found" });
    res.json({ message: "Operator deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete operator", error: err.message });
  }
});

export default router;
