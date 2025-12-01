const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = "mongodb+srv://admin:FutureChuru%407@cluster0.4sw1sv5.mongodb.net/atldb?retryWrites=true&w=majority";

mongoose.connect(MONGO_URI)

const postSchema = new mongoose.Schema({
  title: String,
  description: String,
  photo: String,
  createdAt: { type: Date, default: Date.now }
});

const Post = mongoose.model("Post", postSchema);

// Uploads folder setup
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
app.use("/uploads", express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

app.post("/api/post", upload.single("photo"), async (req, res) => {
  try {
    const post = new Post({
      title: req.body.title,
      description: req.body.description,
      photo: req.file ? req.file.filename : null
    });
    await post.save();
    res.json({ id: post._id, ...post.toObject() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/posts", async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    const formatted = posts.map(p => ({ id: p._id, title: p.title, description: p.description, photo: p.photo }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/post/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (post && post.photo) {
      const imagePath = path.join(uploadsDir, post.photo);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }
    
    await Post.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
