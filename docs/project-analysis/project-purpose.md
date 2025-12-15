# Project Purpose

## Business Purpose and Domain Context

**LTI - Talent Tracking System** is a comprehensive recruitment and candidate management platform designed to streamline the entire hiring process for companies. The system serves as a centralized solution for managing job positions, tracking candidates through interview pipelines, and facilitating data-driven hiring decisions.

The domain focuses on the recruitment and talent acquisition lifecycle, encompassing:
- Candidate profile management with complete employment and education history
- Job position creation and management with detailed specifications
- Multi-stage interview process orchestration
- Interview flow configuration and tracking
- Candidate-to-position application management
- Performance scoring and evaluation throughout the interview stages

## Core Problems the System Solves

### 1. **Fragmented Candidate Information**
The system consolidates all candidate data—personal information, education history, work experience, and CV files—in a single, structured repository, eliminating the need for scattered spreadsheets or multiple data sources.

### 2. **Manual Interview Process Tracking**
LTI automates the tracking of candidates through predefined interview flows, allowing recruiters to see at a glance where each candidate stands in the hiring pipeline for any given position.

### 3. **Lack of Standardized Evaluation**
By implementing structured interview steps with scoring mechanisms, the system ensures consistent evaluation criteria across all candidates and interviewers.

### 4. **Limited Visibility and Reporting**
The platform provides clear visibility into the recruitment pipeline, showing average scores, current interview stages, and candidate status for each position.

### 5. **Inefficient Recruiter Workflow**
The system streamlines the recruiter's daily tasks through a centralized dashboard, reducing time spent on administrative tasks and enabling focus on candidate engagement.

## Target Users and Stakeholders

### Primary Users

#### Recruiters / HR Professionals
- **Role**: Main system users who manage the day-to-day recruitment activities
- **Key Activities**: 
  - Adding new candidates to the system
  - Reviewing candidate profiles and CVs
  - Managing position applications
  - Tracking candidates through interview stages
  - Updating interview stage progress

#### Hiring Managers
- **Role**: Decision-makers overseeing specific positions **(Inferred)**
- **Key Activities**:
  - Defining position requirements
  - Reviewing candidate pipelines for their positions
  - Participating in interview processes

### Secondary Stakeholders

#### Interviewers (Employees)
- **Role**: Company employees conducting interviews
- **Key Activities**:
  - Conducting scheduled interviews
  - Providing scores and notes on candidate performance

#### System Administrators **(Inferred)**
- **Role**: Technical staff maintaining the platform
- **Key Activities**:
  - Managing interview flow configurations
  - Maintaining company and employee data
  - Ensuring system availability

#### Candidates **(Implicit)**
- **Role**: Individuals applying for positions
- **Impact**: Their information is managed through the system, though they don't directly interact with the platform in the current implementation

## High-Level Capabilities

### Candidate Management
- Create and store comprehensive candidate profiles
- Upload and manage CV files (PDF, DOCX formats)
- Track complete education history with institutions, degrees, and dates
- Maintain detailed work experience records
- Unique candidate identification by email

### Position Management
- Define job positions with comprehensive details (description, requirements, responsibilities, salary range, benefits)
- Configure position visibility and status (Draft, Open, Closed, Hired)
- Associate positions with specific companies and interview flows
- Set application deadlines and contact information

### Interview Flow Orchestration
- Define customizable interview flows with multiple sequential steps
- Configure interview types (technical, behavioral, etc.)
- Associate interview flows with specific positions
- Track candidate progress through each interview stage

### Application Tracking
- Link candidates to positions through formal applications
- Track application dates and current interview stage
- Maintain notes throughout the application lifecycle
- View all candidates applying for a specific position

### Interview Management
- Schedule interviews with specific employees
- Record interview results and scores
- Maintain interview notes for future reference
- Calculate average candidate performance scores across multiple interviews

### Reporting and Visibility
- View candidates by position with their current interview stage
- Calculate and display average interview scores
- Track position pipeline status
- Monitor application progress **(Inferred: basic reporting capabilities exist)**

### File Management
- Secure file upload for candidate CVs
- Support for PDF and DOCX formats
- File storage with path and type tracking
- Upload date tracking for audit purposes

---

**Note**: Some capabilities marked as **(Inferred)** are based on data model structure and typical recruitment system requirements but may not be fully implemented in the current codebase.







