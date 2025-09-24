const express = require("express");
const Comment = require("../models/Comment");
const Post = require("../models/Post"); // to validate postId
const auth = require("../middlewares/auth.middleware");
const router = express.Router();

router.post("/:postId", auth, async (req, res) => {
  try {
    const { content } = req.body;
    const postId = req.params.postId;

    const comment = new Comment({
      content,
      post: postId,
      author: req.user._id
    });

    await comment.save();
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all comments for a post
router.get("/", async (req, res) => {
  try {
    const { postId } = req.query;
    const filter = postId ? { post: postId } : {};
    const comments = await Comment.find(filter)
      .populate("author", "username email")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a single comment
router.get("/:id", async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id).populate(
      "author",
      "username email"
    );
    if (!comment) return res.status(404).json({ error: "Comment not found" });
    res.json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Comment
router.put("/:id", auth, async (req, res) => {
  try {
    const { content } = req.body;
    let comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ error: "Comment not found" });

    // Only author can update
    if (comment.author.toString() !== req.user._id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    if (content) comment.content = content;

    const updatedComment = await comment.save();
    res.json(updatedComment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Comment
router.delete("/:id", auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ error: "Comment not found" });

    // Only author can delete
    if (comment.author.toString() !== req.user._id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await comment.deleteOne();
    res.json({ message: "Comment deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
