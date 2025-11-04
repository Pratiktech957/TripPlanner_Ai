import mongoose from "mongoose";

const userProfileSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true, index: true },
  trips: [{
    destination: String,
    duration: Number,
    budget: Number,
    preferences: [String],
    dates: { start: Date, end: Date },
    notes: String,
    createdAt: { type: Date, default: Date.now }
  }],
  preferences: {
    budgetRange: { min: { type: Number, default: 0 }, max: { type: Number, default: 0 } },
    travelStyle: [String],
    dietaryRestrictions: [String],
    healthConcerns: [String],
    interests: [String],
    preferredLanguage: { type: String, default: "english" }
  },
  emergencyContacts: [{
    name: String,
    phone: String,
    relationship: String
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const UserProfile = mongoose.models.UserProfile || mongoose.model("UserProfile", userProfileSchema);

export default UserProfile;
