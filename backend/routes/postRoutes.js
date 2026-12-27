import { Router } from "express";
import multer from "multer";
import auth from "../middleware/auth.js";
import { createPost, getFeed, likePost, unlikePost, addComment, deletePost } from "../controllers/postController.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)
      ? cb(null, true) : cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed")),
});

const router = Router();

router.get("/", getFeed);
router.post("/", auth, upload.single("image"), createPost);
router.post("/:id/like", auth, likePost);
router.delete("/:id/like", auth, unlikePost);
router.post("/:id/comments", auth, addComment);
router.delete("/:id", auth, deletePost);
export default router;