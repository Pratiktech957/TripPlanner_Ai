import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  tripId: String,
  category: String,
  estimated: Number,
  actual: Number,
  currency: { type: String, default: "USD" },
  notes: String,
  createdAt: { type: Date, default: Date.now }
});

const Budget = mongoose.models.Budget || mongoose.model("Budget", budgetSchema);

export default Budget;
