# Backend Architecture

## Overview

The backend is a **TypeScript-based Node.js application** using **Express** as the web framework and **Prisma ORM** for database access. The architecture follows **Domain-Driven Design (DDD)** principles with a clear separation of concerns across multiple layers.

The backend runs on **port 3010** and exposes a RESTful API consumed by the React frontend.

## Technology Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | - | Runtime environment |
| **TypeScript** | ^4.9.5 | Type-safe language |
| **Express** | ^4.19.2 | Web framework |
| **Prisma** | ^5.13.0 | ORM and database migrations |
| **PostgreSQL** | - | Relational database |
| **Docker** | - | Database containerization |

### Supporting Libraries

| Library | Purpose |
|---------|---------|
| **dotenv** | Environment variable management |
| **cors** | Cross-origin resource sharing |
| **multer** | File upload handling |
| **swagger-jsdoc** | API documentation (configured but not fully implemented) |
| **swagger-ui-express** | API documentation UI |

### Development & Testing

| Tool | Purpose |
|------|---------|
| **ts-node / ts-node-dev** | Development server with hot reload |
| **Jest** | Testing framework |
| **ts-jest** | TypeScript Jest integration |
| **ESLint + Prettier** | Code quality and formatting |

## Layered Architecture

The backend follows a **three-layer architecture** with clear boundaries:

```
src/
├── domain/          # Domain Layer (Business Logic)
├── application/     # Application Layer (Use Cases)
└── presentation/    # Presentation Layer (API Interface)
```

### 1. Domain Layer (`src/domain/`)

**Responsibility**: Encapsulates core business logic and domain entities.

**Structure**:
```
domain/
└── models/
    ├── Application.ts
    ├── Candidate.ts
    ├── Company.ts
    ├── Education.ts
    ├── Employee.ts
    ├── Interview.ts
    ├── InterviewFlow.ts
    ├── InterviewStep.ts
    ├── InterviewType.ts
    ├── Position.ts
    ├── Resume.ts
    └── WorkExperience.ts
```

**Key Characteristics**:
- **Domain Models as Classes**: Each entity is represented as a TypeScript class with properties, constructors, and methods
- **Business Logic Encapsulation**: Models contain their own save/update/query logic
- **Direct Database Access**: Models directly interact with Prisma Client (violates pure DDD but pragmatic for this project size)
- **Rich Domain Objects**: Not just data containers—include behavior (e.g., `Candidate.save()`, `Candidate.findOne()`)

**Example Pattern**:
```typescript
export class Candidate {
    id?: number;
    firstName: string;
    lastName: string;
    email: string;
    // ... other properties
    
    constructor(data: any) {
        // Initialize from data
    }
    
    async save() {
        // Persistence logic
    }
    
    static async findOne(id: number): Promise<Candidate | null> {
        // Query logic
    }
}
```

**Observations**:
- Models act as both **Domain Entities** and **Active Records**
- Direct Prisma dependency in models couples domain to infrastructure
- **Inferred**: This trade-off prioritizes development speed over strict separation

### 2. Application Layer (`src/application/`)

**Responsibility**: Orchestrates use cases and application-specific business rules.

**Structure**:
```
application/
├── services/
│   ├── candidateService.ts
│   ├── candidateService.test.ts
│   ├── positionService.ts
│   ├── positionService.test.ts
│   └── fileUploadService.ts
└── validator.ts
```

**Key Services**:

#### `candidateService.ts`
- `addCandidate()`: Orchestrates candidate creation with related entities (education, work experience, CV)
- `findCandidateById()`: Retrieves candidate with all related data
- `updateCandidateStage()`: Updates candidate's interview stage for a specific application

#### `positionService.ts`
- `getCandidatesByPositionService()`: Retrieves all candidates for a position with their interview stage and average score
- `getInterviewFlowByPositionService()`: Retrieves the interview flow configuration for a position

#### `fileUploadService.ts`
- Handles CV file uploads using Multer
- Validates file types (PDF and DOCX only)
- Stores files with timestamp prefixes

#### `validator.ts`
- Validates candidate data against business rules
- Uses regex patterns for email and phone validation
- Enforces field length constraints

**Characteristics**:
- **Transaction Coordination**: Services coordinate multi-step operations across multiple domain models
- **Error Handling**: Catches and transforms domain errors into application-level exceptions
- **Validation**: Pre-validates data before passing to domain models

### 3. Presentation Layer (`src/presentation/`)

**Responsibility**: Handles HTTP requests/responses and API contracts.

**Structure**:
```
presentation/
└── controllers/
    ├── candidateController.ts
    ├── candidateController.test.ts
    ├── positionController.ts
    └── positionController.test.ts
```

**Controllers**:
- **candidateController**: Handles candidate-related HTTP endpoints
  - `addCandidateController`: POST candidate creation
  - `getCandidateById`: GET candidate by ID
  - `updateCandidateStageController`: PUT update interview stage
  
- **positionController**: Handles position-related HTTP endpoints
  - `getCandidatesByPosition`: GET all candidates for a position
  - `getInterviewFlowByPosition`: GET interview flow for a position

**Responsibilities**:
- Request parameter parsing and validation
- HTTP status code management
- Error response formatting
- Calling appropriate application services
- Response serialization

### 4. Routes (`src/routes/`)

**Structure**:
```
routes/
├── candidateRoutes.ts
└── positionRoutes.ts
```

**Routing Configuration**:
- **candidateRoutes**: 
  - `POST /candidates` - Create candidate
  - `GET /candidates/:id` - Get candidate by ID
  - `PUT /candidates/:id` - Update candidate stage
  
- **positionRoutes**: 
  - `GET /position/:id/candidates` - Get candidates by position
  - `GET /position/:id/interview-flow` - Get interview flow **(Inferred from service)**

**Pattern**: Express Router instances exported and mounted in main application

### 5. Entry Point (`src/index.ts`)

**Responsibilities**:
- Express app initialization
- Middleware configuration (JSON parsing, CORS, Prisma injection)
- Route registration
- Global error handling
- Server startup on port 3010

**Key Middleware**:
```typescript
// Prisma injection into request object
app.use((req, res, next) => {
  req.prisma = prisma;
  next();
});

// CORS configuration
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

## Architectural and Design Patterns

### 1. **Domain-Driven Design (DDD)**
- **Entities**: Classes with unique identifiers (Candidate, Position, Interview)
- **Value Objects**: Embedded objects without independent identity (Education, WorkExperience) **(Note: Currently implemented as entities, could be refactored)**
- **Aggregates**: Candidate as aggregate root containing Education, WorkExperience, and Resume
- **Services**: Application services for use case orchestration

### 2. **Active Record Pattern**
- Domain models include both data and persistence behavior
- Models directly call Prisma methods
- Trade-off: Simpler for small-medium projects, but couples domain to database

### 3. **Layered Architecture**
- Clear separation: Presentation → Application → Domain
- Dependency direction: Presentation depends on Application, Application depends on Domain
- **Inferred**: Not strict—Domain depends on infrastructure (Prisma)

### 4. **Repository Pattern (Partial)**
- Implemented implicitly through static methods on domain models
- Example: `Candidate.findOne(id)` acts as a repository method
- **Observation**: Could be extracted into explicit repository classes for better separation

### 5. **Service Layer Pattern**
- Application services encapsulate complex use case logic
- Coordinate between multiple domain entities
- Handle transactions and error transformations

### 6. **MVC Pattern (Controller Layer)**
- Controllers handle request/response
- Services handle business logic
- Models handle data and persistence

## Authentication and Authorization

**Current State**: **No authentication or authorization implemented**

**Observations**:
- All endpoints are publicly accessible
- No user sessions or JWT tokens
- No role-based access control (RBAC)
- Employee model exists but not used for authentication

**Inferred Future Requirements**:
- Login for recruiters and employees
- Role-based permissions (Recruiter, Hiring Manager, Interviewer, Admin)
- Candidate data access restrictions
- API token/session management

## Error Handling

### Strategy

1. **Domain Level**:
   - Throws specific errors for business rule violations
   - Prisma error handling with specific error codes (e.g., `P2002` for unique constraint violations)

2. **Application Level**:
   - Catches domain errors and re-throws with context
   - Validation errors thrown before domain interaction

3. **Presentation Level**:
   - Controllers catch all errors
   - Maps errors to appropriate HTTP status codes:
     - `400` - Bad Request (validation errors)
     - `404` - Not Found
     - `500` - Internal Server Error
   - Returns JSON error responses with message and optional error details

4. **Global Error Handler**:
   ```typescript
   app.use((err: any, req: Request, res: Response, next: NextFunction) => {
     console.error(err.stack);
     res.status(500).send('Something broke!');
   });
   ```

### Error Response Format
```json
{
  "message": "Error description",
  "error": "Detailed error message"
}
```

## Scalability Considerations

### Current Architecture Strengths
- **Stateless Design**: No server-side sessions (easily horizontally scalable)
- **Database ORM**: Prisma provides connection pooling
- **Modular Structure**: Services can be split into microservices if needed

### Current Limitations
1. **Single Database Connection**: Prisma client instantiated once, no connection pooling configuration visible
2. **File Storage**: Local file system storage (not scalable) - should migrate to cloud storage (S3, Azure Blob)
3. **No Caching**: No Redis or in-memory caching for frequently accessed data
4. **Synchronous Operations**: No background job processing for heavy operations
5. **No Rate Limiting**: API endpoints unprotected from abuse

### Scaling Recommendations **(Inferred)**
- Implement caching layer for candidate/position queries
- Move file uploads to object storage (AWS S3, Google Cloud Storage)
- Add background job queue for email notifications, report generation
- Implement API rate limiting and request throttling
- Add database read replicas for read-heavy operations
- Consider microservices split: Candidate Service, Position Service, Interview Service

## Database Layer

### ORM: Prisma
- **Schema Definition**: `prisma/schema.prisma` defines all models
- **Migrations**: Automated migration system in `prisma/migrations/`
- **Type Safety**: Generates TypeScript types from schema
- **Query Builder**: Fluent API for database queries

### Connection Management
- Single `PrismaClient` instance created in `index.ts`
- Injected into Express request object via middleware
- **Observation**: Domain models instantiate their own Prisma clients—creates multiple connections

### Database: PostgreSQL
- Containerized via Docker Compose
- Connection string hardcoded in `schema.prisma` (should use environment variable)
- Default credentials: `LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/LTIdb`

## Configuration Management

### Environment Variables
- Managed via `dotenv` package
- `.env` file for configuration
- **Observation**: Database URL currently hardcoded in schema.prisma instead of using `process.env.DATABASE_URL`

### Build & Deployment
```json
{
  "scripts": {
    "start": "node dist/index.js",      // Production
    "dev": "ts-node-dev ...",            // Development
    "build": "tsc",                      // Compile TypeScript
    "test": "jest"                       // Run tests
  }
}
```

## Logging and Monitoring

**Current State**: Minimal
- `console.log` and `console.error` statements throughout code
- Request logging middleware:
  ```typescript
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
  ```

**Inferred Improvements Needed**:
- Structured logging (Winston, Pino)
- Log levels (debug, info, warn, error)
- Centralized log aggregation
- Application performance monitoring (APM)
- Health check endpoints

## API Documentation

**Configured**: Swagger dependencies present (`swagger-jsdoc`, `swagger-ui-express`)

**Implemented**: Partial
- `api-spec.yaml` exists with OpenAPI 3.0 specification
- Swagger UI integration not visible in `index.ts`
- **Inferred**: Swagger endpoint not currently exposed

---

## Summary

The backend demonstrates a **pragmatic, layered architecture** suitable for a small-to-medium recruitment management system. It leverages **DDD principles** while making practical trade-offs (Active Record pattern, domain-infrastructure coupling) for development velocity. The architecture is **modular** and **testable**, though several production concerns (authentication, caching, logging, file storage) remain as future enhancements.







