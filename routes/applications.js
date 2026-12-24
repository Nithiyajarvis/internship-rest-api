const express = require("express");
const db = require("../db");

const router = express.Router();

router.post("/", (req, res) => {
  const {
    internship_id,
    student_name,
    email,
    phone,
    resume_link,
    cover_letter
  } = req.body || {};

  if (!internship_id || !student_name || !email ||
      !phone || !resume_link) {
    return res.status(400).json({
      success: false,
      error: "Please fill all required fields."
    });
  }

  const internship = db.prepare(
    "SELECT id FROM internships WHERE id = ?"
  ).get(internship_id);

  if (!internship) {
    return res.status(404).json({
      success: false,
      error: "Internship not found."
    });
  }

  const result = db.prepare(`
    INSERT INTO applications
    (internship_id, student_name, email, phone, resume_link, cover_letter)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    internship_id,
    student_name,
    email,
    phone,
    resume_link,
    cover_letter || ""
  );

  res.status(201).json({
    success: true,
    message: "Application submitted successfully!",
    application_id: result.lastInsertRowid
  });
});

module.exports = router;
