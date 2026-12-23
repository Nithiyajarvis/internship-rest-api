const ALLOWED_WORK_MODES = ["Remote", "Hybrid", "On-site"];

function validateInternship(input, { partial = false } = {}) {
  const errors = {};
  const output = {};

  const requiredFields = [
    "title",
    "company",
    "domain",
    "location",
    "work_mode",
    "description"
  ];

  for (const field of requiredFields) {
    if (!partial || Object.hasOwn(input, field)) {
      const value = input[field];
      if (typeof value !== "string" || value.trim().length === 0) {
        errors[field] = `${field} is required and must be a non-empty string.`;
      } else {
        output[field] = value.trim();
      }
    }
  }

  if (Object.hasOwn(input, "work_mode") && !ALLOWED_WORK_MODES.includes(input.work_mode)) {
    errors.work_mode = "work_mode must be Remote, Hybrid, or On-site.";
  }

  if (!partial || Object.hasOwn(input, "skills")) {
    const skills = input.skills === undefined ? [] : input.skills;
    if (!Array.isArray(skills) || skills.some((skill) => typeof skill !== "string" || !skill.trim())) {
      errors.skills = "skills must be an array of non-empty strings.";
    } else {
      output.skills = skills.map((skill) => skill.trim());
    }
  }

  for (const field of ["stipend", "apply_url"]) {
    if (!partial || Object.hasOwn(input, field)) {
      const value = input[field] === undefined
        ? (field === "stipend" ? "Not specified" : "")
        : input[field];

      if (typeof value !== "string") {
        errors[field] = `${field} must be a string.`;
      } else {
        output[field] = value.trim();
      }
    }
  }

  if (output.apply_url) {
    try {
      const url = new URL(output.apply_url);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid protocol");
    } catch {
      errors.apply_url = "apply_url must be a valid http or https URL.";
    }
  }

  return { errors, value: output };
}

module.exports = { validateInternship, ALLOWED_WORK_MODES };
