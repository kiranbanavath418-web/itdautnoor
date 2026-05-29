const express = require("express");
const path = require("path");
const multer = require("multer");

const app = express();
const PORT = 5000;

/* MIDDLEWARE */
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

/* FILE UPLOAD CONFIG */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

/* =========================
   SIMPLE IN-MEMORY DATA
========================= */

let updates = [
    { text: "Admissions Open for 2026 Career Programs" },
    { text: "Skill Development Workshops Available" }
];

let showcase = [
    {
        image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=500&q=80",
        title: "Digital Literacy Lab"
    },
    {
        image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=500&q=80",
        title: "Skill Development Program"
    }
];

/* =========================
   API ROUTES (UPDATED)
========================= */

/* GET UPDATES (formerly news) */
app.get("/updates", (req, res) => {
    res.json(updates);
});

/* ADD UPDATE (ADMIN USE) */
app.post("/updates", (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Text required" });

    updates.unshift({ text });
    res.json({ message: "Update added successfully", updates });
});

/* GET SHOWCASE (formerly gallery) */
app.get("/showcase", (req, res) => {
    res.json(showcase);
});

/* ADD SHOWCASE ITEM (ADMIN UPLOAD) */
app.post("/showcase", upload.single("image"), (req, res) => {
    const { title } = req.body;

    if (!req.file) {
        return res.status(400).json({ error: "Image required" });
    }

    const newItem = {
        image: "/uploads/" + req.file.filename,
        title: title || "Untitled"
    };

    showcase.unshift(newItem);

    res.json({
        message: "Showcase added successfully",
        item: newItem
    });
});

/* IMAGE UPLOAD ONLY (OPTIONAL USE) */
app.post("/upload", upload.single("image"), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }

    res.json({
        imagePath: "/uploads/" + req.file.filename
    });
});
app.use("/uploads", express.static("uploads"));

/* ROUTES */
app.get("/", (req, res) => {
    res.send("Server running...");
});

app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/admin", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "admin.html"));
});

/* START SERVER */
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});