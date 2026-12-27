import mongoose from "mongoose";

const person = { userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, username: String };

// Post schema with embedded likes and comments
const postSchema = new mongoose.Schema({
  ...person,
  text: { type: String, trim: true, default: "", maxlength: 1000 },
  imageUrl: { type: String, default: "" },
  likes: [{ ...person, _id: false }],
  comments: [{ ...person, text: String, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true });

postSchema.index({ createdAt: -1 });
export default mongoose.model("Post", postSchema);