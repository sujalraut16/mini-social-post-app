import { v2 as cloudinary } from "cloudinary";
import Post from "../models/Post.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = (buffer) => new Promise((resolve, reject) => {
  cloudinary.uploader.upload_stream({ folder: "social-posts" },
    (err, result) => (err ? reject(err) : resolve(result.secure_url))).end(buffer);
});

const me = (req) => ({ userId: req.user.id, username: req.user.username });

const send = (res, post, status = 200) =>
  post ? res.status(status).json(post) : res.status(404).json({ message: "Post not found" });

export const createPost = async (req, res) => {
  const text = String(req.body?.text ?? "").trim();
  if (!text && !req.file) return res.status(400).json({ message: "Add text or an image" });
  const imageUrl = req.file ? await upload(req.file.buffer) : "";
  send(res, await Post.create({ ...me(req), text, imageUrl }), 201);
};

export const getFeed = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const posts = await Post.find().sort({ createdAt: -1 }).skip((page - 1) * 10).limit(10);
  res.json(posts);
};

export const likePost = async (req, res) => {
  // Adds the like only if this user hasn't liked it yet
  await Post.updateOne({ _id: req.params.id, "likes.userId": { $ne: req.user.id } }, { $push: { likes: me(req) } });
  send(res, await Post.findById(req.params.id));
};

export const unlikePost = async (req, res) => {
  send(res, await Post.findByIdAndUpdate(req.params.id,
    { $pull: { likes: { userId: req.user.id } } }, { returnDocument: "after" }));
};

export const addComment = async (req, res) => {
  const text = String(req.body?.text ?? "").trim();
  if (!text) return res.status(400).json({ message: "Comment cannot be empty" });
  send(res, await Post.findByIdAndUpdate(req.params.id,
    { $push: { comments: { ...me(req), text } } }, { returnDocument: "after" }), 201);
};

export const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (String(post.userId) !== req.user.id) {
    return res.status(403).json({ message: "You can only delete your own posts" });
  }
  // Best-effort cleanup of the uploaded image on Cloudinary
  if (post.imageUrl) {
    const match = post.imageUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z]+$/i);
    if (match) await cloudinary.uploader.destroy(match[1]).catch(() => {});
  }
  await post.deleteOne();
  res.json({ _id: post._id });
};