const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// Uploads folder
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
app.use("/uploads", express.static(uploadsDir));

// Data file
const dataFile = path.join(__dirname, "posts.json");

// Load posts from file
const loadPosts = () => {
  if (fs.existsSync(dataFile)) {
    return JSON.parse(fs.readFileSync(dataFile, "utf-8"));
  }
  return [];
};

// Save posts to file
const savePosts = (posts) => {
  fs.writeFileSync(dataFile, JSON.stringify(posts, null, 2));
};

let posts = loadPosts();

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Add post
app.post("/api/post", upload.single("photo"), (req, res) => {
  const post = {
    id: Date.now(),
    title: req.body.title,
    description: req.body.description,
    photo: req.file ? req.file.filename : null
  };
  posts.push(post);
  savePosts(posts);
  res.json(post);
});

// Get all posts
app.get("/api/posts", (req, res) => res.json(posts));

// Delete post
app.delete("/api/post/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const post = posts.find(p => p.id === id);
  
  // Delete image file
  if (post && post.photo) {
    const imagePath = path.join(uploadsDir, post.photo);
    if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
  }
  
  posts = posts.filter(p => p.id !== id);
  savePosts(posts);
  res.json({ success: true });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
