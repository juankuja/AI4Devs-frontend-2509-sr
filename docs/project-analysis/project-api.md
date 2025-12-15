# API Documentation

## Overview

The LTI backend exposes a **RESTful API** over HTTP on **port 3010**. The API follows REST conventions with JSON request/response bodies. CORS is enabled for the frontend running on `http://localhost:3000`.

**Base URL**: `http://localhost:3010`

**Content-Type**: `application/json` (except file uploads which use `multipart/form-data`)

## API Endpoints

### Candidate Management

#### 1. Create Candidate

**Endpoint**: `POST /candidates`

**Description**: Creates a new candidate with education history, work experience, and optional CV file.

**Authentication**: None (public endpoint)

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "firstName": "string (required, 2-50 chars, letters only)",
  "lastName": "string (required, 2-50 chars, letters only)",
  "email": "string (required, valid email format, unique)",
  "phone": "string (optional, valid phone format)",
  "address": "string (optional, max 100 chars)",
  "educations": [
    {
      "institution": "string (max 100 chars)",
      "title": "string (max 100 chars)",
      "startDate": "string (format: YYYY-MM-DD)",
      "endDate": "string (format: YYYY-MM-DD, optional)"
    }
  ],
  "workExperiences": [
    {
      "company": "string (max 100 chars)",
      "position": "string (max 100 chars)",
      "description": "string (max 200 chars, optional)",
      "startDate": "string (format: YYYY-MM-DD)",
      "endDate": "string (format: YYYY-MM-DD, optional)"
    }
  ],
  "cv": {
    "filePath": "string (file path from upload endpoint)",
    "fileType": "string (MIME type)"
  }
}
```

**Example Request**:
```json
{
  "firstName": "Albert",
  "lastName": "Saelices",
  "email": "albert.saelices@gmail.com",
  "phone": "656874937",
  "address": "Calle Sant Dalmir 2, 5ºB. Barcelona",
  "educations": [
    {
      "institution": "UC3M",
      "title": "Computer Science",
      "startDate": "2006-12-31",
      "endDate": "2010-12-26"
    }
  ],
  "workExperiences": [
    {
      "company": "Coca Cola",
      "position": "SWE",
      "description": "",
      "startDate": "2011-01-13",
      "endDate": "2013-01-17"
    }
  ],
  "cv": {
    "filePath": "uploads/1715760936750-cv.pdf",
    "fileType": "application/pdf"
  }
}
```

**Success Response** (`201 Created`):
```json
{
  "message": "Candidate added successfully",
  "data": {
    "id": 1,
    "firstName": "Albert",
    "lastName": "Saelices",
    "email": "albert.saelices@gmail.com",
    "phone": "656874937",
    "address": "Calle Sant Dalmir 2, 5ºB. Barcelona",
    "educations": [...],
    "workExperiences": [...],
    "resumes": [...]
  }
}
```

**Error Responses**:

| Status Code | Scenario | Response Body |
|-------------|----------|---------------|
| `400 Bad Request` | Invalid input data (validation failure) | `{ "message": "Error adding candidate", "error": "Validation error details" }` |
| `400 Bad Request` | Email already exists | `{ "message": "The email already exists in the database" }` |
| `500 Internal Server Error` | Database connection failure or other server error | `{ "message": "Error adding candidate", "error": "Error details" }` |

**Validation Rules**:
- `firstName`: 2-50 characters, letters only (including ñ, á, é, í, ó, ú)
- `lastName`: 2-50 characters, letters only
- `email`: Valid email format, must be unique
- `phone`: Optional, valid phone format (international or local)
- Date fields: Must be in `YYYY-MM-DD` format

---

#### 2. Get Candidate by ID

**Endpoint**: `GET /candidates/:id`

**Description**: Retrieves complete candidate information including education, work experience, resumes, and application history with interview details.

**Authentication**: None

**Path Parameters**:
- `id` (integer, required): Candidate ID

**Example Request**:
```
GET /candidates/1
```

**Success Response** (`200 OK`):
```json
{
  "id": 1,
  "firstName": "Albert",
  "lastName": "Saelices",
  "email": "albert.saelices@gmail.com",
  "phone": "656874937",
  "address": "Calle Sant Dalmir 2, 5ºB. Barcelona",
  "educations": [
    {
      "id": 1,
      "institution": "UC3M",
      "title": "Computer Science",
      "startDate": "2006-12-31T00:00:00.000Z",
      "endDate": "2010-12-26T00:00:00.000Z"
    }
  ],
  "workExperiences": [
    {
      "id": 1,
      "company": "Coca Cola",
      "position": "SWE",
      "description": "",
      "startDate": "2011-01-13T00:00:00.000Z",
      "endDate": "2013-01-17T00:00:00.000Z"
    }
  ],
  "resumes": [
    {
      "id": 1,
      "filePath": "uploads/1715760936750-cv.pdf",
      "fileType": "application/pdf",
      "uploadDate": "2024-05-28T10:30:00.000Z"
    }
  ],
  "applications": [
    {
      "id": 1,
      "positionId": 1,
      "position": {
        "id": 1,
        "title": "Senior Backend Engineer"
      },
      "applicationDate": "2024-05-28T00:00:00.000Z",
      "currentInterviewStep": 2,
      "notes": "Strong candidate",
      "interviews": [
        {
          "interviewDate": "2024-05-30T10:00:00.000Z",
          "interviewStep": {
            "name": "Technical Interview"
          },
          "score": 85,
          "notes": "Good technical skills"
        }
      ]
    }
  ]
}
```

**Error Responses**:

| Status Code | Scenario | Response Body |
|-------------|----------|---------------|
| `400 Bad Request` | Invalid ID format | `{ "error": "Invalid ID format" }` |
| `404 Not Found` | Candidate not found | `{ "error": "Candidate not found" }` |
| `500 Internal Server Error` | Server error | `{ "error": "Internal Server Error" }` |

---

#### 3. Update Candidate Interview Stage

**Endpoint**: `PUT /candidates/:id`

**Description**: Updates the current interview stage for a candidate's application to a specific position.

**Authentication**: None

**Path Parameters**:
- `id` (integer, required): Candidate ID

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "applicationId": "integer (required)",
  "currentInterviewStep": "integer (required, interview step ID)"
}
```

**Example Request**:
```json
{
  "applicationId": 1,
  "currentInterviewStep": 3
}
```

**Success Response** (`200 OK`):
```json
{
  "message": "Candidate stage updated successfully",
  "data": {
    "id": 1,
    "positionId": 1,
    "candidateId": 1,
    "applicationDate": "2024-05-28T00:00:00.000Z",
    "currentInterviewStep": 3,
    "notes": "Strong candidate",
    "interviews": [
      {
        "interviewDate": "2024-05-30T10:00:00.000Z",
        "interviewStep": "Technical Interview",
        "score": 85
      }
    ]
  }
}
```

**Error Responses**:

| Status Code | Scenario | Response Body |
|-------------|----------|---------------|
| `400 Bad Request` | Invalid application ID format | `{ "error": "Invalid position ID format" }` |
| `400 Bad Request` | Invalid interview step format | `{ "error": "Invalid currentInterviewStep format" }` |
| `400 Bad Request` | Generic update error | `{ "message": "Error updating candidate stage", "error": "Error details" }` |
| `404 Not Found` | Application not found | `{ "message": "Application not found", "error": "Error: Application not found" }` |
| `500 Internal Server Error` | Unknown server error | `{ "message": "Error updating candidate stage", "error": "Unknown error" }` |

---

### Position Management

#### 4. Get Candidates by Position

**Endpoint**: `GET /position/:id/candidates`

**Description**: Retrieves all candidates who have applied to a specific position, including their current interview stage and average interview score.

**Authentication**: None

**Path Parameters**:
- `id` (integer, required): Position ID

**Example Request**:
```
GET /position/1/candidates
```

**Success Response** (`200 OK`):
```json
[
  {
    "fullName": "Albert Saelices",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 85,
    "id": 1,
    "applicationId": 1
  },
  {
    "fullName": "Jane Doe",
    "currentInterviewStep": "HR Interview",
    "averageScore": 90,
    "id": 2,
    "applicationId": 2
  }
]
```

**Response Fields**:
- `fullName`: Concatenated first name and last name
- `currentInterviewStep`: Name of the current interview step
- `averageScore`: Average of all interview scores for this application (0 if no interviews)
- `id`: Candidate ID
- `applicationId`: Application ID

**Error Responses**:

| Status Code | Scenario | Response Body |
|-------------|----------|---------------|
| `404 Not Found` | Position not found | `{ "message": "Position not found" }` **(Inferred)** |
| `500 Internal Server Error` | Server error | `{ "message": "Error retrieving candidates", "error": "Error details" }` |

---

#### 5. Get Interview Flow by Position

**Endpoint**: `GET /position/:id/interview-flow`

**Description**: Retrieves the complete interview flow configuration for a position, including all interview steps in order.

**Authentication**: None **(Inferred from pattern)**

**Path Parameters**:
- `id` (integer, required): Position ID

**Example Request**:
```
GET /position/1/interview-flow
```

**Success Response** (`200 OK`):
```json
{
  "interviewFlow": {
    "positionName": "Senior Backend Engineer",
    "id": 1,
    "description": "Standard engineering interview process",
    "interviewSteps": [
      {
        "id": 1,
        "interviewFlowId": 1,
        "interviewTypeId": 1,
        "name": "Phone Screening",
        "orderIndex": 1
      },
      {
        "id": 2,
        "interviewFlowId": 1,
        "interviewTypeId": 2,
        "name": "Technical Interview",
        "orderIndex": 2
      },
      {
        "id": 3,
        "interviewFlowId": 1,
        "interviewTypeId": 3,
        "name": "Cultural Fit",
        "orderIndex": 3
      }
    ]
  }
}
```

**Error Responses**:

| Status Code | Scenario | Response Body |
|-------------|----------|---------------|
| `404 Not Found` | Position not found | `{ "message": "Position not found", "error": "Error details" }` |
| `500 Internal Server Error` | Server error | `{ "message": "Server error", "error": "Error details" }` |

---

### File Management

#### 6. Upload File

**Endpoint**: `POST /upload`

**Description**: Uploads a CV file (PDF or DOCX) and returns the file path and type to be used when creating a candidate.

**Authentication**: None

**Request Headers**:
```
Content-Type: multipart/form-data
```

**Request Body**: Form data with file field
- `file` (binary, required): The CV file to upload

**Supported File Types**:
- PDF (`.pdf`, MIME type: `application/pdf`)
- Microsoft Word (`.docx`, MIME type: `application/vnd.openxmlformats-officedocument.wordprocessingml.document`)

**Example Request** (using cURL):
```bash
curl -X POST http://localhost:3010/upload \
  -F "file=@/path/to/resume.pdf"
```

**Success Response** (`200 OK`):
```json
{
  "filePath": "uploads/1715760936750-cv.pdf",
  "fileType": "application/pdf"
}
```

**Response Fields**:
- `filePath`: Server path where the file is stored (use this in candidate creation)
- `fileType`: MIME type of the uploaded file

**Error Responses**:

| Status Code | Scenario | Response Body |
|-------------|----------|---------------|
| `400 Bad Request` | Invalid file type (not PDF or DOCX) | `{ "error": "Invalid file type. Only PDF and DOCX are allowed." }` **(Inferred)** |
| `400 Bad Request` | No file provided | `{ "error": "No file uploaded" }` **(Inferred)** |
| `500 Internal Server Error` | File upload error | `{ "error": "Error during file upload process" }` |

**File Storage**:
- Files stored in `uploads/` directory
- Filename format: `{timestamp}-{originalname}`
- Example: `1715760936750-resume.pdf`

---

### Health Check

#### 7. Root Endpoint

**Endpoint**: `GET /`

**Description**: Basic health check endpoint to verify server is running.

**Authentication**: None

**Example Request**:
```
GET /
```

**Success Response** (`200 OK`):
```
Hola LTI!
```

---

## Authentication and Authorization

**Current Implementation**: **No authentication or authorization**

All endpoints are publicly accessible. There is no:
- User login or session management
- API tokens or JWT
- Role-based access control
- Request authentication

**Inferred Future Requirements**:
- Recruiter login with session/token
- Employee authentication for conducting interviews
- Role-based permissions (Admin, Recruiter, Hiring Manager, Interviewer)
- Candidate data access restrictions

---

## Common Response Patterns

### Success Responses

| Status Code | Usage |
|-------------|-------|
| `200 OK` | Successful GET, PUT requests |
| `201 Created` | Successful POST requests (resource creation) |

### Error Response Format

All error responses follow this structure:
```json
{
  "message": "Human-readable error description",
  "error": "Detailed error message or technical details"
}
```

### Common Error Codes

| Status Code | Meaning | Common Scenarios |
|-------------|---------|------------------|
| `400 Bad Request` | Invalid input data | Validation errors, malformed JSON, invalid IDs |
| `404 Not Found` | Resource not found | Invalid candidate/position/application ID |
| `500 Internal Server Error` | Server-side error | Database connection errors, unhandled exceptions |

---

## CORS Configuration

**Allowed Origin**: `http://localhost:3000`

**Credentials**: Enabled (`credentials: true`)

**Allowed Methods** **(Inferred)**: GET, POST, PUT, DELETE, OPTIONS

**Allowed Headers** **(Inferred)**: Content-Type, Authorization (if implemented)

---

## API Design Patterns

### 1. **RESTful Resource Design**
- Resources: Candidates, Positions
- Standard HTTP methods: GET, POST, PUT
- Hierarchical URLs: `/position/:id/candidates`

### 2. **Nested Resources**
- `/position/:id/candidates` - Candidates belonging to a position
- `/position/:id/interview-flow` - Interview flow of a position

### 3. **Comprehensive Read Operations**
- GET endpoints return full object graphs with related entities
- Eager loading: Candidate includes educations, work experiences, resumes, applications

### 4. **Multi-Step Workflows**
- File upload is separate from candidate creation
- Upload returns file path to include in candidate payload

### 5. **Consistent Error Handling**
- Structured error responses with `message` and `error` fields
- Appropriate HTTP status codes

---

## API Usage Examples

### Complete Candidate Creation Flow

#### Step 1: Upload CV
```bash
curl -X POST http://localhost:3010/upload \
  -F "file=@resume.pdf"
```

Response:
```json
{
  "filePath": "uploads/1715760936750-cv.pdf",
  "fileType": "application/pdf"
}
```

#### Step 2: Create Candidate
```bash
curl -X POST http://localhost:3010/candidates \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Albert",
    "lastName": "Saelices",
    "email": "albert@example.com",
    "educations": [
      {
        "institution": "UC3M",
        "title": "Computer Science",
        "startDate": "2006-12-31",
        "endDate": "2010-12-26"
      }
    ],
    "workExperiences": [
      {
        "company": "Coca Cola",
        "position": "SWE",
        "startDate": "2011-01-13",
        "endDate": "2013-01-17"
      }
    ],
    "cv": {
      "filePath": "uploads/1715760936750-cv.pdf",
      "fileType": "application/pdf"
    }
  }'
```

#### Step 3: Retrieve Candidate
```bash
curl http://localhost:3010/candidates/1
```

### Position Candidate Management Flow

#### Get Candidates for Position
```bash
curl http://localhost:3010/position/1/candidates
```

#### Update Candidate Stage
```bash
curl -X PUT http://localhost:3010/candidates/1 \
  -H "Content-Type: application/json" \
  -d '{
    "applicationId": 1,
    "currentInterviewStep": 3
  }'
```

---

## API Versioning

**Current State**: No versioning implemented

**URL Pattern**: No `/v1/` prefix

**Inferred**: For future versions, recommend:
- URL versioning: `/v1/candidates`, `/v2/candidates`
- Or header-based versioning: `Accept: application/vnd.lti.v1+json`

---

## Rate Limiting and Throttling

**Current State**: Not implemented

**Inferred Requirements**:
- Rate limiting per IP address
- Higher limits for authenticated users
- Protection against abuse and DDoS

---

## API Documentation Tools

**Configured**: Swagger/OpenAPI
- OpenAPI 3.0 specification exists in `backend/api-spec.yaml`
- Swagger UI dependencies installed
- **Inferred**: Swagger UI endpoint not currently exposed (e.g., `/api-docs`)

**Recommendation**: Mount Swagger UI at `/api-docs` for interactive API exploration

---

## Summary

The API provides **comprehensive CRUD operations** for candidate and position management with a **RESTful design**. The endpoints support the complete recruitment workflow from candidate creation through interview stage progression. While functional, the API currently lacks authentication, versioning, and rate limiting—important considerations for production deployment. The error handling is consistent, and the use of nested resources for position-candidate relationships follows REST best practices.







