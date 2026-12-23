# EdVyro Task 03 – REST API Development

Internship Management REST API built with Node.js, Express and SQLite.

## Features

- Create, read, update and delete internship records (CRUD).
- SQLite database with automatically created table.
- Input validation and JSON error responses.
- Pagination with `page` and `limit`.
- Search by title, company or description.
- Filter by domain and work mode.
- Parameterized SQL statements.

## Requirements

- Node.js 18 or newer
- npm

## Setup

Open a terminal in this project folder and run:

```bash
npm install
npm run seed
npm start
```

The API runs at `http://localhost:3000`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/internships` | List internships |
| GET | `/api/internships/:id` | Get one internship |
| POST | `/api/internships` | Create internship |
| PUT | `/api/internships/:id` | Update internship |
| DELETE | `/api/internships/:id` | Delete internship |

### Pagination and filters

- `GET /api/internships?page=1&limit=10`
- `GET /api/internships?search=developer`
- `GET /api/internships?domain=Web%20Development`
- `GET /api/internships?workMode=Remote`

Maximum page size is 100.

## Example create request

```json
{
  "title": "Backend Developer Intern",
  "company": "Demo Software",
  "domain": "Software Development",
  "location": "Remote",
  "work_mode": "Remote",
  "description": "Build and test REST API features.",
  "skills": ["Node.js", "Express", "SQLite"],
  "stipend": "₹7,000 per month",
  "apply_url": "https://example.com/apply"
}
```

`work_mode` must be `Remote`, `Hybrid`, or `On-site`. Required text fields cannot be empty. `skills` must be an array of non-empty strings.

## Testing

Start the server using `npm start`, then open `requests.http` in VS Code. If the REST Client extension is installed, use **Send Request** above each request. Otherwise, test the URLs in a REST client such as Postman or Thunder Client.

Check these cases:
1. Health endpoint returns `success: true`.
2. List endpoint returns records and pagination details.
3. POST with valid JSON returns HTTP 201.
4. POST with missing required fields returns HTTP 400.
5. GET for an unknown ID returns HTTP 404.
6. PUT updates a record.
7. DELETE removes a record.

## Database

SQLite file `internships.db` is created automatically when the app starts. It is excluded from Git using `.gitignore`.

## Project structure

```text
EdVyro-Task-03/
├── db.js
├── server.js
├── validation.js
├── seed.js
├── requests.http
├── package.json
├── README.md
└── .gitignore
```
