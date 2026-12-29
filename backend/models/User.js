import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String }, // Google login-এর ক্ষেত্রে খালি থাকতে পারে
    phone: { type: String, trim: true },
    avatar: { type: String, default: "" },
    role: {
      type: String,
      enum: ["CUSTOMER", "OPERATOR", "ADMIN"],
      default: "CUSTOMER",
    },
    isActive: { type: Boolean, default: true },
    provider: { type: String, enum: ["credentials", "google"], default: "credentials" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
