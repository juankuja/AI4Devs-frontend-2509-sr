# Data Model

## Overview

The LTI system uses a **relational data model** implemented in **PostgreSQL** and managed through **Prisma ORM**. The model is designed to support a comprehensive recruitment workflow, tracking candidates, positions, companies, employees, applications, and multi-stage interview processes.

The data model consists of **12 primary entities** with well-defined relationships that enable tracking candidates through interview pipelines while maintaining historical records of all interactions.

## Entity Descriptions

### 1. Candidate

Represents individuals applying for positions within the system.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `firstName` | String | VarChar(100), Required | Candidate's first name |
| `lastName` | String | VarChar(100), Required | Candidate's last name |
| `email` | String | VarChar(255), Unique, Required | Contact email |
| `phone` | String | VarChar(15), Optional | Contact phone number |
| `address` | String | VarChar(100), Optional | Residential address |

**Business Rules**:
- Email must be unique across all candidates
- Email serves as the natural candidate identifier
- A candidate can have multiple educations, work experiences, resumes, and applications

### 2. Education

Represents academic qualifications of candidates.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `institution` | String | VarChar(100), Required | Educational institution name |
| `title` | String | VarChar(250), Required | Degree or certification title |
| `startDate` | DateTime | Required | Education start date |
| `endDate` | DateTime | Optional | Education end date (null if ongoing) |
| `candidateId` | Integer | Foreign Key, Required | Reference to Candidate |

**Business Rules**:
- Multiple education records per candidate allowed
- End date can be null for ongoing education
- Belongs to exactly one candidate

### 3. WorkExperience

Represents professional employment history of candidates.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `company` | String | VarChar(100), Required | Employer name |
| `position` | String | VarChar(100), Required | Job title/role |
| `description` | String | VarChar(200), Optional | Job responsibilities |
| `startDate` | DateTime | Required | Employment start date |
| `endDate` | DateTime | Optional | Employment end date (null if current) |
| `candidateId` | Integer | Foreign Key, Required | Reference to Candidate |

**Business Rules**:
- Multiple work experiences per candidate allowed
- End date can be null for current employment
- Belongs to exactly one candidate

### 4. Resume

Stores uploaded CV/resume files for candidates.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `filePath` | String | VarChar(500), Required | File system path to uploaded file |
| `fileType` | String | VarChar(50), Required | MIME type (e.g., application/pdf) |
| `uploadDate` | DateTime | Required | Timestamp of upload |
| `candidateId` | Integer | Foreign Key, Required | Reference to Candidate |

**Business Rules**:
- Supports PDF and DOCX formats
- Multiple resumes per candidate allowed (version history)
- Upload date automatically set on creation

### 5. Company

Represents organizations hiring through the system.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `name` | String | Unique, Required | Company name |

**Business Rules**:
- Company name must be unique
- A company can have multiple employees and positions

### 6. Employee

Represents company staff members who conduct interviews.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `companyId` | Integer | Foreign Key, Required | Reference to Company |
| `name` | String | Required | Employee full name |
| `email` | String | Unique, Required | Employee email address |
| `role` | String | Required | Job role/title |
| `isActive` | Boolean | Default: true | Whether employee is active |

**Business Rules**:
- Email must be unique across all employees
- Belongs to exactly one company
- Can be deactivated rather than deleted (soft delete pattern)

### 7. InterviewType

Defines types/categories of interviews (e.g., technical, behavioral).

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `name` | String | Required | Interview type name |
| `description` | String | Optional | Interview type description |

**Business Rules**:
- Used to categorize interview steps
- Can be reused across multiple interview flows
- **Inferred examples**: "Technical Interview", "HR Interview", "Cultural Fit"

### 8. InterviewFlow

Represents a predefined sequence of interview stages for positions.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `description` | String | Optional | Flow description/name |

**Business Rules**:
- Contains multiple interview steps in a specific order
- Can be reused across multiple positions
- Defines the complete interview pipeline

### 9. InterviewStep

Represents a single stage within an interview flow.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `interviewFlowId` | Integer | Foreign Key, Required | Reference to InterviewFlow |
| `interviewTypeId` | Integer | Foreign Key, Required | Reference to InterviewType |
| `name` | String | Required | Step name |
| `orderIndex` | Integer | Required | Position in the flow sequence |

**Business Rules**:
- Belongs to exactly one interview flow
- Has exactly one interview type
- `orderIndex` determines the execution sequence
- Used to track candidate progression

### 10. Position

Represents job openings at companies.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `companyId` | Integer | Foreign Key, Required | Reference to Company |
| `interviewFlowId` | Integer | Foreign Key, Required | Reference to InterviewFlow |
| `title` | String | Required | Job title |
| `description` | String | Required | Job summary |
| `status` | String | Default: "Draft" | Position status |
| `isVisible` | Boolean | Default: false | Public visibility flag |
| `location` | String | Required | Job location |
| `jobDescription` | String | Required | Detailed job description |
| `requirements` | String | Optional | Job requirements |
| `responsibilities` | String | Optional | Job responsibilities |
| `salaryMin` | Float | Optional | Minimum salary |
| `salaryMax` | Float | Optional | Maximum salary |
| `employmentType` | String | Optional | Full-time, part-time, contract, etc. |
| `benefits` | String | Optional | Job benefits |
| `companyDescription` | String | Optional | Company overview |
| `applicationDeadline` | DateTime | Optional | Last date to apply |
| `contactInfo` | String | Optional | Contact information |

**Business Rules**:
- Belongs to exactly one company
- Has exactly one interview flow (defines evaluation process)
- Status values **(Inferred)**: "Draft", "Open", "Closed", "Filled"
- `isVisible` controls whether position appears in public listings
- Can have multiple applications from different candidates

### 11. Application

Links candidates to positions they've applied for and tracks their progress.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `positionId` | Integer | Foreign Key, Required | Reference to Position |
| `candidateId` | Integer | Foreign Key, Required | Reference to Candidate |
| `applicationDate` | DateTime | Required | When candidate applied |
| `currentInterviewStep` | Integer | Foreign Key, Required | Reference to InterviewStep |
| `notes` | String | Optional | Recruiter notes |

**Business Rules**:
- Links exactly one candidate to exactly one position
- Tracks current stage in the interview pipeline
- A candidate can apply to multiple positions (multiple applications)
- Application date automatically set on creation
- Notes field for recruiter annotations throughout the process

### 12. Interview

Represents a completed or scheduled interview session.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | Integer | Primary Key, Auto-increment | Unique identifier |
| `applicationId` | Integer | Foreign Key, Required | Reference to Application |
| `interviewStepId` | Integer | Foreign Key, Required | Reference to InterviewStep |
| `employeeId` | Integer | Foreign Key, Required | Reference to Employee (interviewer) |
| `interviewDate` | DateTime | Required | Date/time of interview |
| `result` | String | Optional | Interview outcome |
| `score` | Integer | Optional | Numeric score |
| `notes` | String | Optional | Interview notes |

**Business Rules**:
- Belongs to exactly one application
- Conducted by exactly one employee (interviewer)
- Corresponds to exactly one interview step
- Score used for quantitative evaluation
- Multiple interviews can exist per application (one per interview step)
- **Inferred**: Result values might include "Pass", "Fail", "Pending"

## Entity Relationships

### One-to-Many Relationships

| Parent Entity | Child Entity | Description |
|--------------|--------------|-------------|
| Candidate | Education | A candidate can have multiple education records |
| Candidate | WorkExperience | A candidate can have multiple work experiences |
| Candidate | Resume | A candidate can have multiple resume versions |
| Candidate | Application | A candidate can apply to multiple positions |
| Company | Employee | A company can have multiple employees |
| Company | Position | A company can have multiple job positions |
| InterviewType | InterviewStep | An interview type can be used in multiple steps |
| InterviewFlow | InterviewStep | A flow contains multiple ordered steps |
| InterviewFlow | Position | A flow can be used for multiple positions |
| InterviewStep | Application | A step can be the current step for multiple applications |
| InterviewStep | Interview | A step can have multiple interview instances |
| Position | Application | A position can have multiple candidate applications |
| Application | Interview | An application has multiple interviews (one per step) |
| Employee | Interview | An employee can conduct multiple interviews |

### Many-to-Many Relationships (Through Junction Tables)

**Candidate ↔ Position** (via Application)
- Candidates and positions have a many-to-many relationship
- `Application` serves as the junction table with additional metadata (date, current step, notes)

**InterviewType ↔ InterviewFlow** (via InterviewStep)
- Interview types and flows have a many-to-many relationship
- `InterviewStep` serves as the junction table with additional metadata (name, order)

## Constraints and Indexes

### Unique Constraints

| Entity | Field(s) | Purpose |
|--------|----------|---------|
| Candidate | `email` | Ensure no duplicate candidate emails |
| Company | `name` | Ensure no duplicate company names |
| Employee | `email` | Ensure no duplicate employee emails |

### Foreign Key Constraints

All foreign key relationships enforce **referential integrity**:
- Deleting a parent requires handling child records (cascade or restrict)
- **Inferred**: Current implementation likely uses default Prisma behavior (restrict on delete)

### Implicit Indexes

Prisma automatically creates indexes for:
- All primary keys
- All foreign keys
- All unique constraints

### Performance Considerations **(Inferred)**

Recommended additional indexes:
- `Application(candidateId, positionId)` - for quick candidate-position lookups
- `Interview(applicationId)` - for fetching all interviews for an application
- `Position(status, isVisible)` - for filtering active positions
- `Candidate(email)` - already unique, automatically indexed

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    Candidate {
        int id PK "autoincrement()"
        string firstName "VarChar(100)"
        string lastName "VarChar(100)"
        string email "VarChar(255) unique"
        string phone "VarChar(15)"
        string address "VarChar(100)"
    }

    Education {
        int id PK "autoincrement()"
        string institution "VarChar(100)"
        string title "VarChar(250)"
        datetime startDate
        datetime endDate
        int candidateId FK
    }

    WorkExperience {
        int id PK "autoincrement()"
        string company "VarChar(100)"
        string position "VarChar(100)"
        string description "VarChar(200)"
        datetime startDate
        datetime endDate
        int candidateId FK
    }

    Resume {
        int id PK "autoincrement()"
        string filePath "VarChar(500)"
        string fileType "VarChar(50)"
        datetime uploadDate
        int candidateId FK
    }

    Company {
        int id PK "autoincrement()"
        string name "unique"
    }

    Employee {
        int id PK "autoincrement()"
        int companyId FK
        string name
        string email "unique"
        string role
        boolean isActive "default(true)"
    }

    InterviewType {
        int id PK "autoincrement()"
        string name
        string description
    }

    InterviewFlow {
        int id PK "autoincrement()"
        string description
    }

    InterviewStep {
        int id PK "autoincrement()"
        int interviewFlowId FK
        int interviewTypeId FK
        string name
        int orderIndex
    }

    Position {
        int id PK "autoincrement()"
        int companyId FK
        int interviewFlowId FK
        string title
        string description
        string status "default('Draft')"
        boolean isVisible "default(false)"
        string location
        string jobDescription
        string requirements
        string responsibilities
        float salaryMin
        float salaryMax
        string employmentType
        string benefits
        string companyDescription
        datetime applicationDeadline
        string contactInfo
    }

    Application {
        int id PK "autoincrement()"
        int positionId FK
        int candidateId FK
        datetime applicationDate
        int currentInterviewStep FK
        string notes
    }

    Interview {
        int id PK "autoincrement()"
        int applicationId FK
        int interviewStepId FK
        int employeeId FK
        datetime interviewDate
        string result
        int score
        string notes
    }

    Candidate ||--o{ Education : "has"
    Candidate ||--o{ WorkExperience : "has"
    Candidate ||--o{ Resume : "has"
    Candidate ||--o{ Application : "applies"
    Company ||--o{ Employee : "employs"
    Company ||--o{ Position : "offers"
    InterviewType ||--o{ InterviewStep : "categorizes"
    InterviewFlow ||--o{ InterviewStep : "contains"
    InterviewFlow ||--o{ Position : "defines-process-for"
    InterviewStep ||--o{ Application : "current-step-of"
    InterviewStep ||--o{ Interview : "conducted-at"
    Position ||--o{ Application : "receives"
    Application ||--o{ Interview : "has"
    Employee ||--o{ Interview : "conducts"
```

## Data Model Design Patterns

### 1. **Aggregate Pattern**
- **Candidate** acts as an aggregate root with Education, WorkExperience, and Resume
- Operations on child entities typically go through the candidate

### 2. **Audit Trail Pattern** (Partial)
- `uploadDate` on Resume tracks when files were uploaded
- `applicationDate` on Application tracks when candidates applied
- **Inferred Missing**: No `createdAt`/`updatedAt` timestamps on most entities

### 3. **Soft Delete Pattern**
- `Employee.isActive` allows deactivating without deletion
- **Inferred**: Other entities likely use hard deletes

### 4. **Junction Table with Metadata**
- `Application` joins Candidate + Position with additional data (date, notes, current step)
- `InterviewStep` joins InterviewFlow + InterviewType with additional data (name, order)

### 5. **Workflow State Pattern**
- `Application.currentInterviewStep` tracks workflow state
- `Position.status` tracks position lifecycle state

## Data Integrity Considerations

### Strengths
- Strong foreign key relationships ensure referential integrity
- Unique constraints prevent duplicate candidates and companies
- Required fields enforce essential data presence

### Potential Issues **(Inferred)**

1. **Cascade Delete Behavior**: Unclear what happens when:
   - A candidate is deleted (should cascade to applications?)
   - A position is deleted (should preserve historical applications?)
   - A company is deleted (should cascade to all positions and employees?)

2. **Historical Data**: No soft delete on most entities—deleting a position removes all application history

3. **Data Validation**: Database enforces field lengths and types, but complex business rules must be enforced in application code

4. **Concurrent Updates**: No optimistic locking mechanism (version fields) for handling concurrent edits

## Schema Evolution

### Migration Management
- Prisma migrations tracked in `prisma/migrations/`
- Four migrations present:
  1. `20240528082702_` - Initial schema **(Inferred)**
  2. `20240528085016_` - Schema update
  3. `20240528110522_` - Schema update
  4. `20240528140846_` - Schema update

### Seed Data
- `prisma/seed.ts` file exists for populating initial data
- **Inferred**: Contains sample companies, positions, interview flows, and candidates

---

## Summary

The data model is **comprehensive and well-structured** for a recruitment management system. It effectively models the complete hiring lifecycle with clear entity boundaries and relationships. The model balances **normalization** (separate entities for education, work experience) with **pragmatic denormalization** (extensive fields in Position). The use of **junction tables with metadata** (Application, InterviewStep) demonstrates thoughtful design for tracking workflow state and relationships.

Key strengths include referential integrity enforcement, unique constraints, and support for complex interview workflows. Areas for enhancement include adding audit timestamps, clarifying cascade delete behavior, and implementing soft deletes for historical data preservation.







