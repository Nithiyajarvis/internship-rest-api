# Internship REST API

A REST API for managing internship opportunities and student applications.

## Live Application

**Frontend:** https://nithiyajarvis.github.io/internship-application-management/

**Backend API:** https://internship-rest-api-1.onrender.com

## Technologies Used

- Node.js
- Express.js
- SQLite
- REST API
- Render deployment
- GitHub

## Features

- Create, read, update and delete internship records.
- Submit student internship applications.
- Input validation.
- Pagination support.
- SQLite database storage.
- API health check.
- Error handling.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API status |
| GET | `/api/internships` | Get internships |
| POST | `/api/internships` | Create internship |
| GET | `/api/internships/:id` | Get internship details |
| PUT | `/api/internships/:id` | Update internship |
| DELETE | `/api/internships/:id` | Delete internship |
| POST | `/api/applications` | Submit an application |

## Health Check

Open:

https://internship-rest-api-1.onrender.com/api/health

Expected status: `healthy`

## Testing

The API was tested using PowerShell HTTP requests.

- Internship creation
- Internship listing
- Application submission
- Health check
- Frontend integration

## Deployment

The backend is deployed on Render using its free service.

Note: The free instance may sleep when inactive. Its local SQLite data may not persist across redeployments or restarts without persistent storage.

## Project Repository

https://github.com/Nithiyajarvis/internship-rest-api

## Developer

Nithiya N

Full Stack Development Project – EdVyro
