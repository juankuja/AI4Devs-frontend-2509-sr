# Testing

## Overview

The LTI project includes testing infrastructure for both backend and frontend, though testing coverage is **partial and inconsistent**. The backend uses **Jest** with **ts-jest** for TypeScript support, while the frontend has **React Testing Library** configured. The project demonstrates awareness of testing best practices but has **limited test implementation**.

## Testing Technologies and Frameworks

### Backend Testing Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Jest** | ^29.7.0 | Testing framework |
| **ts-jest** | ^29.1.2 | TypeScript support for Jest |
| **@types/jest** | ^29.5.12 | TypeScript type definitions |

**Configuration**: `backend/jest.config.js`
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
};
```

### Frontend Testing Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Jest** | (bundled with CRA) | Testing framework |
| **@testing-library/react** | ^13.4.0 | React component testing |
| **@testing-library/jest-dom** | ^5.17.0 | Custom DOM matchers |
| **@testing-library/user-event** | ^13.5.0 | User interaction simulation |
| **@types/jest** | ^27.5.2 | TypeScript type definitions |

**Configuration**: `frontend/jest.config.js` **(Inferred - exists per project structure)**

**Script**: `"test": "jest --config jest.config.js"`

**Observation**: Frontend uses a custom Jest config instead of CRA's default `react-scripts test`

---

## Test Types Present

### Backend Tests

#### 1. **Unit Tests**

**Focus**: Testing individual service functions in isolation

**Files**:
- `backend/src/application/services/candidateService.test.ts`
- `backend/src/application/services/positionService.test.ts` **(File exists, content not analyzed)**

**Example Test Pattern**:
```typescript
// candidateService.test.ts
describe('updateCandidateStage', () => {
  it('should update the candidate stage and return the updated application', async () => {
    // Arrange: Mock data and dependencies
    const mockApplication = { ... };
    jest.spyOn(prisma.application, 'findFirst').mockResolvedValue(mockApplication);
    
    // Act: Execute function
    const result = await updateCandidateStage(1, 1, 2);
    
    // Assert: Verify results
    expect(result).toEqual(expect.objectContaining({ ... }));
  });
});
```

**Test Scope**:
- Application service layer
- Business logic functions
- Database interactions (mocked)

#### 2. **Controller Tests** (Partial)

**Files**:
- `backend/src/presentation/controllers/candidateController.test.ts` **(File exists, content not analyzed)**
- `backend/src/presentation/controllers/positionController.test.ts` **(File exists, content not analyzed)**

**Expected Coverage** **(Inferred)**:
- HTTP request handling
- Request validation
- Response formatting
- Error handling

**Observation**: Test files exist but extent of coverage unknown

---

### Frontend Tests

**Status**: **Testing infrastructure configured but no test files analyzed**

**Expected Test Types** **(Inferred from Testing Library setup)**:

#### 1. **Component Tests**
- Rendering components
- User interactions
- Prop validation
- Component state changes

#### 2. **Integration Tests**
- Component composition
- Data flow between components
- Form submissions
- API integration (mocked)

**Testing Library Philosophy**: Test components as users would interact with them (not implementation details)

---

### Missing Test Types

Based on the codebase analysis, the following test types are **not present**:

| Test Type | Status | Recommendation |
|-----------|--------|----------------|
| **End-to-End Tests** | ❌ Not present | Add Cypress, Playwright, or Selenium |
| **Integration Tests (API)** | ❌ Not present | Test full API request/response cycles |
| **Load/Performance Tests** | ❌ Not present | Add k6 or Artillery for API load testing |
| **Visual Regression Tests** | ❌ Not present | Consider Chromatic or Percy for UI consistency |
| **Contract Tests** | ❌ Not present | Consider Pact for API contract testing |

---

## Test Folder Structure and Naming Conventions

### Backend Structure

**Pattern**: **Collocated Tests**

Tests are placed alongside the source files they test:

```
src/
├── application/
│   └── services/
│       ├── candidateService.ts
│       ├── candidateService.test.ts     ← Test file
│       ├── positionService.ts
│       └── positionService.test.ts      ← Test file
└── presentation/
    └── controllers/
        ├── candidateController.ts
        ├── candidateController.test.ts  ← Test file
        ├── positionController.ts
        └── positionController.test.ts   ← Test file
```

**Naming Convention**: `{filename}.test.ts`

**Benefits**:
- Easy to find tests for a given file
- Encourages writing tests alongside code
- Clear 1:1 relationship between source and test files

---

### Frontend Structure

**Expected Pattern** **(Inferred from CRA conventions)**:

```
src/
├── components/
│   ├── AddCandidateForm.js
│   ├── AddCandidateForm.test.js      ← Test file (expected)
│   ├── FileUploader.js
│   └── FileUploader.test.js          ← Test file (expected)
└── services/
    ├── candidateService.js
    └── candidateService.test.js      ← Test file (expected)
```

**Alternative Pattern**: `__tests__/` directory

```
src/
├── components/
│   ├── __tests__/
│   │   ├── AddCandidateForm.test.js
│   │   └── FileUploader.test.js
│   ├── AddCandidateForm.js
│   └── FileUploader.js
```

**Observation**: No frontend test files visible in the provided structure—tests may be missing or not yet implemented

---

## Common Testing Patterns

### 1. **Mocking Pattern** (Backend)

**Approach**: Mock external dependencies (database, Prisma client)

**Example**:
```typescript
jest.mock('@prisma/client', () => {
  const mockPrisma = {
    application: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  };
  return { PrismaClient: jest.fn(() => mockPrisma) };
});
```

**Benefits**:
- Isolates unit under test
- Prevents actual database calls during testing
- Faster test execution

**Pattern**: **Test Doubles** (mocks, stubs, spies)

---

### 2. **Arrange-Act-Assert (AAA) Pattern**

**Structure**: Clear three-phase test organization

```typescript
it('should update the candidate stage and return the updated application', async () => {
  // ARRANGE: Set up test data and mocks
  const mockApplication = { id: 1, positionId: 1, candidateId: 1, ... };
  jest.spyOn(prisma.application, 'findFirst').mockResolvedValue(mockApplication);
  jest.spyOn(prisma.application, 'update').mockResolvedValue({ 
    ...mockApplication, 
    currentInterviewStep: 2 
  });

  // ACT: Execute the function under test
  const result = await updateCandidateStage(1, 1, 2);

  // ASSERT: Verify the results
  expect(result).toEqual(expect.objectContaining({
    ...mockApplication,
    currentInterviewStep: 2,
  }));
});
```

**Benefits**:
- Clear test structure
- Easy to understand test intent
- Consistent across test suite

---

### 3. **Describe/It Structure**

**Pattern**: Hierarchical test organization

```typescript
describe('updateCandidateStage', () => {
  it('should update the candidate stage and return the updated application', async () => {
    // Test implementation
  });

  // Additional test cases (inferred)
  it('should throw an error when application is not found', async () => {
    // Test error handling
  });

  it('should validate interview step exists', async () => {
    // Test validation
  });
});
```

**Benefits**:
- Groups related tests
- Provides context for test failures
- Enables selective test execution

---

### 4. **Test Data Builders** (Partial)

**Pattern**: Creating reusable test data objects

**Example** (from analyzed test):
```typescript
const mockApplication = {
  id: 1,
  positionId: 1,
  candidateId: 1,
  currentInterviewStep: 1,
  applicationDate: new Date(),
  notes: null,
};
```

**Improvement Recommendation**: Extract to factory functions

```typescript
// test/factories/applicationFactory.ts
export const createMockApplication = (overrides = {}) => ({
  id: 1,
  positionId: 1,
  candidateId: 1,
  currentInterviewStep: 1,
  applicationDate: new Date(),
  notes: null,
  ...overrides
});

// Usage
const mockApplication = createMockApplication({ currentInterviewStep: 3 });
```

---

### 5. **Async/Await Testing**

**Pattern**: Testing asynchronous operations

```typescript
it('should update the candidate stage and return the updated application', async () => {
  // Mock async Prisma methods
  jest.spyOn(prisma.application, 'findFirst').mockResolvedValue(mockApplication);
  
  // Await async function
  const result = await updateCandidateStage(1, 1, 2);
  
  // Assert results
  expect(result).toEqual(...);
});
```

**Characteristics**:
- Uses `async/await` syntax
- `mockResolvedValue()` for promise mocks
- Jest automatically handles async test completion

---

## Assertions and Matchers

### Jest Matchers Used

**Example from analyzed test**:
```typescript
expect(result).toEqual(expect.objectContaining({
  ...mockApplication,
  currentInterviewStep: 2,
}));
```

**Common Jest Matchers** (inferred usage):
- `toEqual()`: Deep equality comparison
- `toBe()`: Reference/value equality
- `expect.objectContaining()`: Partial object matching
- `toHaveBeenCalled()`: Spy/mock call verification
- `toThrow()`: Exception testing

### Testing Library Matchers (Frontend)

**Available with `@testing-library/jest-dom`**:
- `toBeInTheDocument()`: Element presence
- `toHaveTextContent()`: Text verification
- `toBeDisabled()`: Element state
- `toHaveValue()`: Input value checking
- `toHaveClass()`: CSS class verification

**Example** (expected pattern):
```typescript
import { render, screen } from '@testing-library/react';
import { AddCandidateForm } from './AddCandidateForm';

it('renders candidate form', () => {
  render(<AddCandidateForm />);
  expect(screen.getByLabelText('Nombre')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /enviar/i })).toBeEnabled();
});
```

---

## Test Coverage Strategy

### Current Coverage **(Inferred)**

**Backend**:
- ✅ Partial service layer coverage (`candidateService.test.ts`)
- ⚠️ Controller layer tests exist but extent unknown
- ❌ Domain model methods not tested
- ❌ Validation logic not tested
- ❌ Error handling paths likely incomplete

**Frontend**:
- ❌ No visible test files
- ⚠️ Testing infrastructure configured but unused

### Coverage Metrics **(Inferred - Not Measured)**

**Recommended Targets**:
- **Statements**: 80%+
- **Branches**: 75%+
- **Functions**: 80%+
- **Lines**: 80%+

**Current State**: Unknown (no coverage reports visible)

### Coverage Gaps

| Area | Current State | Recommendation |
|------|--------------|----------------|
| **Backend Services** | Partial | Expand to cover all service methods |
| **Backend Controllers** | Unknown | Verify and expand coverage |
| **Backend Models** | None visible | Add tests for domain model methods |
| **Backend Validators** | None visible | Test validation rules and error cases |
| **Frontend Components** | None visible | Add comprehensive component tests |
| **Frontend Services** | None visible | Test API service layer |
| **Error Paths** | Minimal | Test all error scenarios |
| **Integration Tests** | None | Add API integration tests |
| **E2E Tests** | None | Add critical user flow tests |

---

## CI/CD Testing Integration

**Current State**: **Not visible in provided codebase**

**Evidence**:
- No CI/CD configuration files visible (no `.github/workflows/`, `.gitlab-ci.yml`, `Jenkinsfile`)
- Docker Compose for database but no test automation setup

**Inferred CI/CD Requirements**:
1. **Automated Test Execution**: Run tests on every commit/PR
2. **Parallel Test Runs**: Backend and frontend tests simultaneously
3. **Coverage Reporting**: Track coverage trends
4. **Quality Gates**: Fail builds on test failures or coverage drops
5. **Database Setup**: Spin up test database for integration tests

**Recommended CI/CD Pipeline**:
```yaml
# Example GitHub Actions workflow
name: Test Suite
on: [push, pull_request]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_PASSWORD: password
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
    steps:
      - uses: actions/checkout@v2
      - name: Install dependencies
        run: cd backend && npm ci
      - name: Run migrations
        run: cd backend && npx prisma migrate deploy
      - name: Run tests
        run: cd backend && npm test
      - name: Upload coverage
        uses: codecov/codecov-action@v2

  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Install dependencies
        run: cd frontend && npm ci
      - name: Run tests
        run: cd frontend && npm test -- --coverage --watchAll=false
      - name: Upload coverage
        uses: codecov/codecov-action@v2
```

---

## Testing Best Practices Observed

### ✅ Strengths

1. **Modern Testing Framework**: Jest is industry-standard
2. **TypeScript Support**: `ts-jest` enables type-safe tests
3. **Dependency Mocking**: Demonstrates isolation of units under test
4. **Collocated Tests**: Easy discoverability
5. **Clear Test Descriptions**: Descriptive `it()` statements
6. **AAA Pattern**: Structured test organization

### ⚠️ Areas for Improvement

1. **Incomplete Coverage**: Many files lack corresponding tests
2. **No Test Factories**: Mock data defined inline
3. **No Test Utilities**: No shared test helpers
4. **Missing Integration Tests**: No full-stack API tests
5. **No E2E Tests**: No user journey testing
6. **Frontend Tests Missing**: Infrastructure configured but unused
7. **No Coverage Reporting**: Can't track coverage metrics
8. **No CI Integration**: Manual test execution only

---

## Testing Recommendations

### Immediate Actions

1. **Add Coverage Reporting**:
   ```bash
   # Backend
   npm test -- --coverage
   
   # Frontend
   npm test -- --coverage --watchAll=false
   ```

2. **Expand Backend Tests**:
   - Complete service layer coverage
   - Add validator tests
   - Test error scenarios

3. **Add Frontend Tests**:
   ```typescript
   // AddCandidateForm.test.tsx
   describe('AddCandidateForm', () => {
     it('renders form fields', () => { ... });
     it('validates required fields', () => { ... });
     it('submits candidate data', async () => { ... });
     it('displays error messages', () => { ... });
   });
   ```

4. **Create Test Utilities**:
   ```typescript
   // backend/test/factories/index.ts
   export const createMockCandidate = (overrides) => ({ ... });
   export const createMockApplication = (overrides) => ({ ... });
   
   // backend/test/helpers/prisma.ts
   export const mockPrismaClient = () => ({ ... });
   ```

### Medium-Term Goals

5. **API Integration Tests**:
   ```typescript
   // backend/test/integration/candidates.test.ts
   describe('POST /candidates', () => {
     it('creates a candidate with valid data', async () => {
       const response = await request(app)
         .post('/candidates')
         .send(validCandidateData)
         .expect(201);
       
       expect(response.body.data).toHaveProperty('id');
     });
   });
   ```

6. **E2E Tests with Cypress**:
   ```typescript
   // e2e/add-candidate.spec.ts
   describe('Add Candidate Flow', () => {
     it('successfully creates a candidate', () => {
       cy.visit('/add-candidate');
       cy.get('input[name="firstName"]').type('John');
       cy.get('input[name="lastName"]').type('Doe');
       cy.get('input[name="email"]').type('john@example.com');
       cy.get('button[type="submit"]').click();
       cy.contains('Candidato añadido con éxito').should('be.visible');
     });
   });
   ```

7. **CI/CD Integration**: Automated testing on every commit

8. **Test Data Management**: Database seeding for integration tests

### Long-Term Improvements

9. **Contract Testing**: Ensure frontend and backend API contract compatibility

10. **Visual Regression Testing**: Catch unintended UI changes

11. **Performance Testing**: API load testing and frontend performance budgets

12. **Accessibility Testing**: Automated a11y checks with jest-axe

---

## Test Execution

### Backend

**Run All Tests**:
```bash
cd backend
npm test
```

**Run with Coverage**:
```bash
npm test -- --coverage
```

**Watch Mode**:
```bash
npm test -- --watch
```

**Single Test File**:
```bash
npm test -- candidateService.test.ts
```

### Frontend

**Run All Tests**:
```bash
cd frontend
npm test
```

**Run with Coverage**:
```bash
npm test -- --coverage --watchAll=false
```

**Interactive Watch Mode**:
```bash
npm test
```

---

## Summary

The LTI project demonstrates **awareness of testing importance** through configured testing infrastructure and some initial test implementation. However, **test coverage is incomplete**, particularly on the frontend where no tests are visible despite having all necessary dependencies.

### Testing Maturity Assessment

| Category | Maturity Level | Notes |
|----------|---------------|-------|
| **Infrastructure** | 🟢 Mature | Jest configured for both backend and frontend |
| **Backend Unit Tests** | 🟡 Developing | Some tests present, many missing |
| **Frontend Tests** | 🔴 Minimal | Infrastructure ready, tests absent |
| **Integration Tests** | 🔴 Minimal | Not present |
| **E2E Tests** | 🔴 Minimal | Not present |
| **CI/CD Integration** | 🔴 Minimal | Not configured |
| **Coverage Tracking** | 🔴 Minimal | No coverage reporting |

### Key Priorities

1. **Expand Backend Coverage**: Complete service and controller tests
2. **Add Frontend Tests**: Utilize configured Testing Library
3. **Implement Integration Tests**: Test full API request/response cycles
4. **Add E2E Tests**: Cover critical user workflows
5. **Enable CI/CD**: Automate test execution
6. **Track Coverage**: Monitor and improve coverage metrics

With focused effort on these priorities, the project can achieve **production-grade testing maturity** and significantly reduce the risk of regressions.







