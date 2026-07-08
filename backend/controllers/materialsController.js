const multer = require("multer");
const fs = require("fs");
const supabase = require("../supabaseClient");

const upload = multer({ dest: "uploads/" });
const BUCKET = process.env.SUPABASE_BUCKET_NAME;
const ROOT_FOLDER = "materials";

exports.uploadMiddleware = upload.single("file");

// 📤 Upload file to Supabase by class
exports.uploadFile = async (req, res) => {
  const file = req.file;
  const classId = req.body.classId;

  if (!file || !classId) {
    return res.status(400).json({ error: "Missing file or classId" });
  }

  const filePath = `${ROOT_FOLDER}/${classId}/${file.originalname}`;
  const fileBuffer = fs.readFileSync(file.path);

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, fileBuffer, {
      contentType: file.mimetype,
      upsert: true,
    });

  fs.unlinkSync(file.path);

  if (error) return res.status(500).json({ error });

  const publicUrl = supabase.storage.from(BUCKET).getPublicUrl(filePath)
    .data.publicUrl;

  res.json({ fileURL: publicUrl });
};

// 📥 List files for a classId
exports.getFilesByClass = async (req, res) => {
  const classId = req.params.classId;

  if (!classId) return res.status(400).json({ error: "Missing classId" });

  const prefix = `${ROOT_FOLDER}/${classId}`;

  const { data, error } = await supabase.storage.from(BUCKET).list(prefix);

  if (error) return res.status(500).json({ error });

  const files = data.map((file) => {
    const fileUrl = supabase.storage
      .from(BUCKET)
      .getPublicUrl(`${prefix}/${file.name}`).data.publicUrl;

    return { name: file.name, url: fileUrl };
  });

  res.json({ files });
};

// 🗑️ Delete file
exports.deleteFile = async (req, res) => {
  const { classId, filename } = req.params;

  if (!classId || !filename) {
    return res.status(400).json({ error: "Missing classId or filename" });
  }

  const filePath = `${ROOT_FOLDER}/${classId}/${filename}`;
  const { error } = await supabase.storage.from(BUCKET).remove([filePath]);

  if (error) return res.status(500).json({ error });

  res.json({ message: "File deleted successfully" });
};
