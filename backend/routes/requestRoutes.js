import express from "express";
import CollectionRequest from "../models/CollectionRequest.js";
import Category from "../models/Category.js";
import ServiceArea from "../models/ServiceArea.js";
import { verifyToken, allowRoles } from "../middleware/auth.js";

const router = express.Router();

// Unique request number generator
function generateRequestNumber() {
  const stamp = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `SW-${stamp}-${rand}`;
}

// ==========================================
// 1. CUSTOMER ROUTES
// ==========================================

// Create new request (CUSTOMER)
router.post("/", verifyToken, allowRoles("CUSTOMER"), async (req, res) => {
  try {
    const { items, areaId, pickupAddress, preferredDate, preferredTimeSlot, instructions } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "At least one waste category is required" });
    }
    if (!areaId || !pickupAddress || !preferredDate || !preferredTimeSlot) {
      return res.status(400).json({ message: "Area, pickup address, preferred date and time slot are required" });
    }

    const area = await ServiceArea.findOne({ _id: areaId, isActive: true });
    if (!area) {
      return res.status(400).json({ message: "Selected service area is invalid or inactive" });
    }

    const formattedItems = [];
    let estimatedFee = 0;

    for (const item of items) {
      const cat = await Category.findOne({ _id: item.categoryId, isActive: true });
      if (!cat) {
        return res.status(400).json({ message: `Category not found or inactive: ${item.categoryId}` });
      }
      const weight = Number(item.estimatedWeightKg);
      if (isNaN(weight) || weight <= 0) {
        return res.status(400).json({ message: `Valid estimated weight required for ${cat.name}` });
      }

      estimatedFee += weight * cat.pricePerKg;
      formattedItems.push({
        categoryId: cat._id,
        categoryName: cat.name,
        unitPrice: cat.pricePerKg,
        estimatedWeightKg: weight,
        description: (item.description || "").trim(),
        wasteImage: (item.wasteImage || "").trim(),
      });
    }

    const request = await CollectionRequest.create({
      requestNumber: generateRequestNumber(),
      customerId: req.user._id,
      areaId: area._id,
      items: formattedItems,
      pickupAddress: pickupAddress.trim(),
      preferredDate: new Date(preferredDate),
      preferredTimeSlot: preferredTimeSlot.trim(),
      instructions: (instructions || "").trim(),
      estimatedFee: Math.round(estimatedFee * 100) / 100,
      status: "REQUESTED",
      paymentStatus: "UNPAID",
    });

    res.status(201).json({ message: "Collection request submitted", request });
  } catch (err) {
    res.status(500).json({ message: "Failed to create request", error: err.message });
  }
});

// View customer's own requests
router.get("/my-requests", verifyToken, allowRoles("CUSTOMER"), async (req, res) => {
  try {
    const requests = await CollectionRequest.find({ customerId: req.user._id })
      .populate("areaId", "name cityOrDistrict")
      .populate("operatorId", "name phone email")
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch requests", error: err.message });
  }
});

// Cancel customer's own request (only if in REQUESTED, APPROVED or SCHEDULED state)
router.patch("/:id/cancel", verifyToken, allowRoles("CUSTOMER"), async (req, res) => {
  try {
    const request = await CollectionRequest.findOne({ _id: req.params.id, customerId: req.user._id });
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({ message: "Cannot cancel after collection has started" });
    }

    request.status = "CANCELLED";
    await request.save();
    res.json({ message: "Request cancelled", request });
  } catch (err) {
    res.status(500).json({ message: "Failed to cancel request", error: err.message });
  }
});

// ==========================================
// 2. ADMIN ROUTES
// ==========================================

// View all requests (ADMIN)
router.get("/admin/all", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const requests = await CollectionRequest.find()
      .populate("customerId", "name email phone")
      .populate("operatorId", "name email phone")
      .populate("areaId", "name cityOrDistrict")
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch all requests", error: err.message });
  }
});

// Approve request or assign operator (ADMIN)
router.patch("/:id/approve", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const { operatorId } = req.body;
    if (!operatorId) {
      return res.status(400).json({ message: "Operator ID is required" });
    }

    const request = await CollectionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (!["REQUESTED", "APPROVED"].includes(request.status)) {
      return res.status(400).json({ message: "Cannot approve or reassign at this stage" });
    }

    request.operatorId = operatorId;
    request.status = "APPROVED";
    await request.save();

    res.json({ message: "Request approved and operator assigned", request });
  } catch (err) {
    res.status(500).json({ message: "Failed to approve request", error: err.message });
  }
});

// Reject request (ADMIN)
router.patch("/:id/reject", verifyToken, allowRoles("ADMIN"), async (req, res) => {
  try {
    const { reason } = req.body;
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({ message: "Cannot reject after collection starts" });
    }

    request.status = "REJECTED";
    request.rejectionReason = (reason || "Rejected by Admin").trim();
    await request.save();

    res.json({ message: "Request rejected", request });
  } catch (err) {
    res.status(500).json({ message: "Failed to reject request", error: err.message });
  }
});

// ==========================================
// 3. OPERATOR ROUTES
// ==========================================

// View operator's own assigned requests
router.get("/operator/assigned", verifyToken, allowRoles("OPERATOR"), async (req, res) => {
  try {
    const requests = await CollectionRequest.find({ operatorId: req.user._id })
      .populate("customerId", "name email phone")
      .populate("areaId", "name cityOrDistrict")
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch assigned requests", error: err.message });
  }
});

// Schedule pickup (OPERATOR)
router.patch("/:id/schedule", verifyToken, allowRoles("OPERATOR"), async (req, res) => {
  try {
    const { scheduledDate, scheduledTimeSlot } = req.body;
    if (!scheduledDate || !scheduledTimeSlot) {
      return res.status(400).json({ message: "Scheduled date and time slot are required" });
    }

    const request = await CollectionRequest.findOne({ _id: req.params.id, operatorId: req.user._id });
    if (!request) return res.status(404).json({ message: "Assigned request not found" });

    request.scheduledDate = new Date(scheduledDate);
    request.scheduledTimeSlot = scheduledTimeSlot.trim();
    request.status = "SCHEDULED";
    await request.save();

    res.json({ message: "Pickup scheduled", request });
  } catch (err) {
    res.status(500).json({ message: "Failed to schedule pickup", error: err.message });
  }
});

// Record actual weight and calculate final fee (OPERATOR)
router.patch("/:id/collect", verifyToken, allowRoles("OPERATOR"), async (req, res) => {
  try {
    const { itemsWeights, collectionProofImage, collectionNotes } = req.body;
    // itemsWeights = [{ categoryId, actualWeightKg }]
    const request = await CollectionRequest.findOne({ _id: req.params.id, operatorId: req.user._id });
    if (!request) return res.status(404).json({ message: "Assigned request not found" });

    let finalFee = 0;

    for (const item of request.items) {
      const match = (itemsWeights || []).find(
        (w) => String(w.categoryId) === String(item.categoryId)
      );
      if (!match || isNaN(Number(match.actualWeightKg)) || Number(match.actualWeightKg) < 0) {
        return res.status(400).json({ message: `Valid actual weight required for ${item.categoryName}` });
      }
      item.actualWeightKg = Number(match.actualWeightKg);
      finalFee += item.actualWeightKg * item.unitPrice;
    }

    request.finalFee = Math.round(finalFee * 100) / 100;
    request.collectedAt = new Date();
    request.collectionProofImage = (collectionProofImage || "").trim();
    request.collectionNotes = (collectionNotes || "").trim();
    request.status = "AWAITING_PAYMENT";
    await request.save();

    res.json({ message: "Collection recorded and final fee calculated", request });
  } catch (err) {
    res.status(500).json({ message: "Failed to record collection", error: err.message });
  }
});

// Record recycling data and complete request (OPERATOR)
router.patch("/:id/recycle", verifyToken, allowRoles("OPERATOR"), async (req, res) => {
  try {
    const { recyclingData } = req.body;
    // recyclingData = [{ categoryId, recyclableWeightKg, nonRecyclableWeightKg, recyclingCenter, processingNotes }]
    const request = await CollectionRequest.findOne({ _id: req.params.id, operatorId: req.user._id });
    if (!request) return res.status(404).json({ message: "Assigned request not found" });

    if (request.paymentStatus !== "PAID") {
      return res.status(400).json({ message: "Payment must be completed before recording recycling" });
    }

    for (const item of request.items) {
      const match = (recyclingData || []).find(
        (r) => String(r.categoryId) === String(item.categoryId)
      );
      if (!match) {
        return res.status(400).json({ message: `Recycling data missing for ${item.categoryName}` });
      }
      const recyclable = Number(match.recyclableWeightKg);
      const nonRecyclable = Number(match.nonRecyclableWeightKg);

      if (Math.abs(recyclable + nonRecyclable - item.actualWeightKg) > 0.01) {
        return res.status(400).json({
          message: `${item.categoryName}: Recyclable + Non-recyclable must equal Actual weight (${item.actualWeightKg} kg)`,
        });
      }

      item.recyclableWeightKg = recyclable;
      item.nonRecyclableWeightKg = nonRecyclable;
      item.recyclingCenter = (match.recyclingCenter || "").trim();
      item.processingNotes = (match.processingNotes || "").trim();
      item.processingStatus = "PROCESSED";
    }

    request.status = "COMPLETED";
    await request.save();

    res.json({ message: "Recycling recorded and request completed", request });
  } catch (err) {
    res.status(500).json({ message: "Failed to record recycling", error: err.message });
  }
});

// Get request details (CUSTOMER, OPERATOR, ADMIN)
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const request = await CollectionRequest.findById(req.params.id)
      .populate("customerId", "name email phone")
      .populate("operatorId", "name email phone")
      .populate("areaId", "name cityOrDistrict");

    if (!request) return res.status(404).json({ message: "Request not found" });

    if (req.user.role === "CUSTOMER" && String(request.customerId._id) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: not your request" });
    }
    if (req.user.role === "OPERATOR" && String(request.operatorId?._id) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: not assigned to you" });
    }

    res.json({ request });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch request details", error: err.message });
  }
});

export default router;
