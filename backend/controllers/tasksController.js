const multer = require("multer");
const fs = require("fs");
const supabase = require("../supabaseClient");

const upload = multer({ dest: "uploads/" });
const BUCKET = process.env.SUPABASE_BUCKET_NAME;
const ROOT_FOLDER = "tasks";

// Middleware for handling file uploads
exports.uploadMiddleware = upload.single("file");

// 📤 Upload task file
exports.uploadFile = async (req, res) => {
  const file = req.file;
  const classId = req.body.classId;
  const sectionId = req.body.sectionId;
  const teacherId = req.body.teacherId;

  if (!file || !classId || !sectionId || !teacherId) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const filePath = `${ROOT_FOLDER}/${classId}/${sectionId}/${file.originalname}`;
  const fileBuffer = fs.readFileSync(file.path);

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, fileBuffer, {
      contentType: file.mimetype,
      upsert: true,
    });

  // Delete temp file
  fs.unlinkSync(file.path);

  if (error) return res.status(500).json({ error });

  const publicUrl = supabase.storage.from(BUCKET).getPublicUrl(filePath)
    .data.publicUrl;

  res.json({ fileURL: publicUrl });
};

// 📥 Fetch task files by class and section
exports.getFilesByClassAndSection = async (req, res) => {
  const { classId, sectionId } = req.params;

  if (!classId || !sectionId) {
    return res.status(400).json({ error: "Missing classId or sectionId" });
  }

  const prefix = `${ROOT_FOLDER}/${classId}/${sectionId}`;

  const { data, error } = await supabase.storage.from(BUCKET).list(prefix);

  if (error) {
    return res.status(500).json({
      error: error.message || "Failed to list files.",
      details: error,
    });
  }

  if (!Array.isArray(data)) {
    return res
      .status(500)
      .json({ error: "Unexpected response from storage list." });
  }

  const files = data.map((file) => {
    const fileUrl = supabase.storage
      .from(BUCKET)
      .getPublicUrl(`${prefix}/${file.name}`).data.publicUrl;

    return { name: file.name, url: fileUrl };
  });

  res.json({ files });
};

// 🗑️ Delete a task file
exports.deleteFile = async (req, res) => {
  const { classId, sectionId, filename } = req.params;
  if (!classId || !sectionId || !filename) {
    return res.status(400).json({ error: "Missing parameters" });
  }
  const filePath = `tasks/${classId}/${sectionId}/${filename}`;
  const { error } = await supabase.storage.from(BUCKET).remove([filePath]);
  if (error) return res.status(500).json({ error });
  res.json({ message: "Task deleted successfully" });
};
