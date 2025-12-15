# Command: /generate-project-analysis

Use the agent:
.cursor/agents/project-analyst.md

---

## Task
Analyze the current repository and generate a complete set of project analysis documents in Markdown.

---

## Instructions
Using the assigned agent, perform a full static analysis of the codebase and generate the following files exactly at the specified paths:

### 1. docs/project-analysis/project-purpose.md
- Business purpose and domain context
- Core problems the system solves
- Target users and stakeholders
- High-level capabilities

---

### 2. docs/project-analysis/project-backend-architecture.md
- Backend architecture overview
- Technologies, frameworks, and languages
- Layering and responsibilities
- Architectural and design patterns
- Authentication and authorization approach
- Error handling and scalability considerations

---

### 3. docs/project-analysis/project-data-model.md
- Overview of the data model
- Description of all entities
- Relationships between entities
- Constraints and indexes
- ERD diagram using Mermaid syntax

---

### 4. docs/project-analysis/project-api.md
- List of API endpoints
- HTTP methods and paths
- Authentication requirements
- Request parameters
- Response structures
- Error cases

Use Markdown tables where appropriate.

---

### 5. docs/project-analysis/project-frontend-architecture.md
- Frontend architecture overview
- Technologies and frameworks
- Folder and component structure
- State management approach
- Routing and data-fetching strategies
- Performance and maintainability considerations

---

### 6. docs/project-analysis/project-testing.md
- Testing technologies and frameworks in use
- Test types present (unit, integration, e2e, etc.)
- Test folder structure and naming conventions
- Common testing patterns (mocks, fixtures, factories, test data builders)
- Assertions and coverage strategy
- CI/CD testing integration (if inferable)
- Testing best practices observed in the codebase

---

## Constraints
- Do not modify existing source code
- Do not ask follow-up questions
- Do not skip documents even if some information must be inferred
- Clearly label inferred content as **Inferred**

Generate all documents in a single execution.