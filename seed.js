const db = require("./db");

const sampleInternships = [
  {
    title: "Frontend Developer Intern",
    company: "BrightWeb Technologies",
    domain: "Web Development",
    location: "Chennai",
    work_mode: "Hybrid",
    description: "Assist with building responsive web pages using HTML, CSS and JavaScript.",
    skills: ["HTML", "CSS", "JavaScript"],
    stipend: "₹8,000 per month",
    apply_url: "https://example.com/apply/frontend"
  },
  {
    title: "Python Developer Intern",
    company: "CodeNest Labs",
    domain: "Software Development",
    location: "Remote",
    work_mode: "Remote",
    description: "Work with Python APIs, debugging and basic database operations.",
    skills: ["Python", "Flask", "SQLite"],
    stipend: "₹10,000 per month",
    apply_url: "https://example.com/apply/python"
  },
  {
    title: "Data Analyst Intern",
    company: "Insight Analytics",
    domain: "Data Science",
    location: "Bengaluru",
    work_mode: "On-site",
    description: "Prepare datasets, create reports and support data analysis tasks.",
    skills: ["Excel", "SQL", "Python"],
    stipend: "Not specified",
    apply_url: "https://example.com/apply/data"
  }
];

const insert = db.prepare(`
  INSERT INTO internships
    (title, company, domain, location, work_mode, description, skills, stipend, apply_url)
  VALUES
    (@title, @company, @domain, @location, @work_mode, @description, @skills, @stipend, @apply_url)
`);

const seedMany = db.transaction((items) => {
  for (const item of items) {
    const exists = db.prepare(
      "SELECT id FROM internships WHERE title = ? AND company = ?"
    ).get(item.title, item.company);

    if (!exists) {
      insert.run({ ...item, skills: JSON.stringify(item.skills) });
    }
  }
});

seedMany(sampleInternships);
console.log("Sample internship records added.");
db.close();
