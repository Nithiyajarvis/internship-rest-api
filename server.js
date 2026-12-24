const express = require("express");
const express = require("express");
const db = require("./db");
const { validateInternship } = require("./validation");
const applicationsRouter = require("./routes/applications");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));

// CORS settings
app.use((req, res, next) => {
  res.header(
    "Access-Control-Allow-Origin",
    "https://nithiyajarvis.github.io"
  );
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS"
  );
  res.header("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

// Application route
app.use("/api/applications", applicationsRouter);
app.use((req, res, next) => {
  res.header(
    "Access-Control-Allow-Origin",
    "https://nithiyajarvis.github.io"
  );
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS"
  );
  res.header("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

function sendError(res, status, message, details) {
  return res.status(status).json({
    success: false,
    error: message,
    ...(details ? { details } : {})
  });
}

function toPublicRecord(row) {
  if (!row) return null;
  return {
    ...row,
    skills: JSON.parse(row.skills)
  };
}

function parsePositiveInteger(value, fallback) {
  if (value === undefined) return fallback;
  if (!/^[1-9]\d*$/.test(String(value))) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

app.get("/", (_req, res) => {
  res.json({
    name: "EdVyro Internship Management API",
    version: "1.0.0",
    endpoints: {
      health: "GET /api/health",
      list: "GET /api/internships?page=1&limit=10",
      detail: "GET /api/internships/:id",
      create: "POST /api/internships",
      update: "PUT /api/internships/:id",
      delete: "DELETE /api/internships/:id"
    }
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, status: "healthy", database: "connected" });
});

// List internships with pagination and optional search/filter.
app.get("/api/internships", (req, res) => {
  const page = parsePositiveInteger(req.query.page, 1);
  const limit = parsePositiveInteger(req.query.limit, 10);

  if (!page || !limit || limit > 100) {
    return sendError(res, 400, "page must be positive; limit must be between 1 and 100.");
  }

  const search = String(req.query.search || "").trim();
  const domain = String(req.query.domain || "").trim();
  const workMode = String(req.query.workMode || "").trim();

  const conditions = [];
  const params = {};

  if (search) {
    conditions.push("(title LIKE @search OR company LIKE @search OR description LIKE @search)");
    params.search = `%${search}%`;
  }
  if (domain) {
    conditions.push("domain = @domain");
    params.domain = domain;
  }
  if (workMode) {
    if (!["Remote", "Hybrid", "On-site"].includes(workMode)) {
      return sendError(res, 400, "workMode must be Remote, Hybrid, or On-site.");
    }
    conditions.push("work_mode = @workMode");
    params.workMode = workMode;
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const total = db.prepare(`SELECT COUNT(*) AS count FROM internships ${where}`).get(params).count;
  const rows = db.prepare(`
    SELECT * FROM internships
    ${where}
    ORDER BY id DESC
    LIMIT @limit OFFSET @offset
  `).all({ ...params, limit, offset: (page - 1) * limit });

  res.json({
    success: true,
    data: rows.map(toPublicRecord),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
});

// Get one internship.
app.get("/api/internships/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) return sendError(res, 400, "Invalid internship ID.");

  const row = db.prepare("SELECT * FROM internships WHERE id = ?").get(id);
  if (!row) return sendError(res, 404, "Internship not found.");

  res.json({ success: true, data: toPublicRecord(row) });
});

// Create an internship.
app.post("/api/internships", (req, res) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return sendError(res, 400, "Request body must be a JSON object.");
  }

  const { errors, value } = validateInternship(req.body);
  if (Object.keys(errors).length) return sendError(res, 400, "Validation failed.", errors);

  const result = db.prepare(`
    INSERT INTO internships
      (title, company, domain, location, work_mode, description, skills, stipend, apply_url)
    VALUES
      (@title, @company, @domain, @location, @work_mode, @description, @skills, @stipend, @apply_url)
  `).run({
    ...value,
    skills: JSON.stringify(value.skills)
  });

  const created = db.prepare("SELECT * FROM internships WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: "Internship created.", data: toPublicRecord(created) });
});

// Update an internship. PUT accepts any subset of fields and validates supplied values.
app.put("/api/internships/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) return sendError(res, 400, "Invalid internship ID.");

  const existing = db.prepare("SELECT * FROM internships WHERE id = ?").get(id);
  if (!existing) return sendError(res, 404, "Internship not found.");
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return sendError(res, 400, "Request body must be a JSON object.");
  }

  const { errors, value } = validateInternship(req.body, { partial: true });
  if (Object.keys(errors).length) return sendError(res, 400, "Validation failed.", errors);
  if (Object.keys(value).length === 0) return sendError(res, 400, "Provide at least one field to update.");

  const allowed = ["title", "company", "domain", "location", "work_mode", "description", "skills", "stipend", "apply_url"];
  const updates = [];
  const params = { id };

  for (const field of allowed) {
    if (Object.hasOwn(value, field)) {
      updates.push(`${field} = @${field}`);
      params[field] = field === "skills" ? JSON.stringify(value[field]) : value[field];
    }
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  db.prepare(`UPDATE internships SET ${updates.join(", ")} WHERE id = @id`).run(params);

  const updated = db.prepare("SELECT * FROM internships WHERE id = ?").get(id);
  res.json({ success: true, message: "Internship updated.", data: toPublicRecord(updated) });
});

// Delete an internship.
app.delete("/api/internships/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) return sendError(res, 400, "Invalid internship ID.");

  const result = db.prepare("DELETE FROM internships WHERE id = ?").run(id);
  if (result.changes === 0) return sendError(res, 404, "Internship not found.");

  res.json({ success: true, message: "Internship deleted." });
});

// Consistent JSON error for unknown routes.
app.use((_req, res) => sendError(res, 404, "Route not found."));

// Handle invalid JSON and unexpected server errors.
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return sendError(res, 400, "Invalid JSON body.");
  }
  console.error(err);
  return sendError(res, 500, "Internal server error.");
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Internship API running at http://localhost:${PORT}`);
    console.log("Health check: http://localhost:" + PORT + "/api/health");
  });
}

module.exports = app;
