import mongoose from "mongoose";

const journalSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  tripId: String,
  date: { type: Date, default: Date.now },
  title: String,
  content: String,
  photos: [String],
  location: {
    name: String,
    coordinates: { lat: Number, lng: Number }
  },
  mood: String,
  tags: [String],
  language: { type: String, default: "english" },
  createdAt: { type: Date, default: Date.now }
});

const Journal = mongoose.models.Journal || mongoose.model("Journal", journalSchema);

export default Journal;
