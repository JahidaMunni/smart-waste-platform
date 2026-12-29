import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    categoryName: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    estimatedWeightKg: { type: Number, required: true, min: 0 },
    description: { type: String, default: "" },
    wasteImage: { type: String, default: "" },

    actualWeightKg: { type: Number, default: null },
    recyclableWeightKg: { type: Number, default: null },
    nonRecyclableWeightKg: { type: Number, default: null },
    recyclingCenter: { type: String, default: "" },
    processingNotes: { type: String, default: "" },
    processingStatus: {
      type: String,
      enum: ["PENDING", "PROCESSED"],
      default: "PENDING",
    },
  },
  { _id: false }
);

const collectionRequestSchema = new mongoose.Schema(
  {
    requestNumber: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    operatorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    areaId: { type: mongoose.Schema.Types.ObjectId, ref: "ServiceArea", required: true },

    items: { type: [itemSchema], required: true },

    pickupAddress: { type: String, required: true, trim: true },
    preferredDate: { type: Date, required: true },
    preferredTimeSlot: { type: String, required: true, trim: true },
    instructions: { type: String, default: "" },

    scheduledDate: { type: Date, default: null },
    scheduledTimeSlot: { type: String, default: "" },

    collectedAt: { type: Date, default: null },
    collectionProofImage: { type: String, default: "" },
    collectionNotes: { type: String, default: "" },

    estimatedFee: { type: Number, required: true, min: 0 },
    finalFee: { type: Number, default: null },

    status: {
      type: String,
      enum: [
        "REQUESTED",
        "APPROVED",
        "REJECTED",
        "SCHEDULED",
        "COLLECTED",
        "AWAITING_PAYMENT",
        "PAID",
        "COMPLETED",
        "CANCELLED",
      ],
      default: "REQUESTED",
    },
    rejectionReason: { type: String, default: "" },

    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PENDING", "PAID", "FAILED"],
      default: "UNPAID",
    },
  },
  { timestamps: true }
);

export default mongoose.model("CollectionRequest", collectionRequestSchema);
