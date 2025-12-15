# Project frontend testing rules
_Exported on 14/12/2025 at 23:57:24 PET from Cursor (2.2.20)_

---

**User**

Help me define a clear, concise and well structured cursor rules file with testing common patterns and practices currently applied in the project's frontend codebase. Take the frontened analysis documentation @docs/project-analysis/project-testing.md  as reference.

- Generate the file under .cursor/rules/testing-rules.mdc.

- About code coverage: we must achieve 100% coverage on new generated code.
- If you add unit tests code example do it following the language, styles and structures currently being applied

---

**Cursor**

Reviewing the frontend codebase to identify testing patterns and practices before drafting the cursor rules file.


Checking the backend test files to understand the testing patterns used in the project:


Creating the testing rules file based on the codebase patterns and the testing documentation:


```markdown
# Frontend Testing Rules

This document outlines the testing patterns, practices, and conventions for the frontend codebase.

**📖 For detailed testing analysis and strategy, see:** [`docs/project-analysis/project-testing.md`](../../docs/project-analysis/project-testing.md)

## Quick Reference

- **Testing Framework**: Jest (via react-scripts)
- **Component Testing**: React Testing Library (@testing-library/react)
- **DOM Matchers**: @testing-library/jest-dom
- **User Interactions**: @testing-library/user-event
- **Coverage Requirement**: **100% coverage on all new code**
- **Test Location**: Collocated tests alongside source files (`ComponentName.test.js` or `ComponentName.test.tsx`)

## Coverage Requirements

### Mandatory Coverage
- **ALL new code MUST achieve 100% test coverage**
- This includes:
  - All component files (`.js` or `.tsx`)
  - All service files (`.js`)
  - All utility functions
  - All custom hooks
  - All error handling paths
  - All conditional branches

### Coverage Verification
- Run tests with coverage: `npm test -- --coverage --watchAll=false`
- Verify coverage reports before committing
- Ensure all statements, branches, functions, and lines are covered

## Test File Structure

### Naming Convention
- **USE** `{ComponentName}.test.js` for JavaScript components
- **USE** `{ComponentName}.test.tsx` for TypeScript components
- **USE** `{serviceName}.test.js` for service files
- **PLACE** test files alongside source files (collocated pattern)

```
src/
├── components/
│   ├── AddCandidateForm.js
│   ├── AddCandidateForm.test.js      ← Test file
│   ├── FileUploader.js
│   └── FileUploader.test.js          ← Test file
└── services/
    ├── candidateService.js
    └── candidateService.test.js      ← Test file
```

### Test File Template

```javascript
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import ComponentName from './ComponentName';

describe('ComponentName', () => {
  // Test cases
});
```

## Testing Patterns

### 1. Arrange-Act-Assert (AAA) Pattern

**ALWAYS** structure tests using the AAA pattern for clarity:

```javascript
describe('AddCandidateForm', () => {
  it('should render form fields correctly', () => {
    // ARRANGE: Set up test data and render component
    render(<AddCandidateForm />);
    
    // ACT: Query for elements (implicit in this case)
    
    // ASSERT: Verify expected behavior
    expect(screen.getByLabelText('Nombre')).toBeInTheDocument();
    expect(screen.getByLabelText('Apellido')).toBeInTheDocument();
    expect(screen.getByLabelText('Correo Electrónico')).toBeInTheDocument();
  });
});
```

### 2. Describe/It Structure

**USE** hierarchical test organization with `describe` blocks:

```javascript
describe('ComponentName', () => {
  describe('rendering', () => {
    it('should render all form fields', () => { });
    it('should display initial values', () => { });
  });

  describe('user interactions', () => {
    it('should update input values on change', () => { });
    it('should submit form with valid data', () => { });
  });

  describe('error handling', () => {
    it('should display error message on API failure', () => { });
  });
});
```

### 3. Component Rendering Tests

**TEST** component rendering and initial state:

```javascript
describe('RecruiterDashboard', () => {
  it('should render dashboard title', () => {
    render(<RecruiterDashboard />);
    expect(screen.getByText('Dashboard del Reclutador')).toBeInTheDocument();
  });

  it('should render navigation buttons', () => {
    render(<RecruiterDashboard />);
    expect(screen.getByText('Añadir Nuevo Candidato')).toBeInTheDocument();
    expect(screen.getByText('Ir a Posiciones')).toBeInTheDocument();
  });

  it('should render logo image', () => {
    render(<RecruiterDashboard />);
    const logo = screen.getByAltText('LTI Logo');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('src');
  });
});
```

### 4. Form Input Testing

**TEST** form inputs, validation, and user interactions:

```javascript
describe('AddCandidateForm', () => {
  it('should update firstName when user types', async () => {
    const user = userEvent.setup();
    
    // ARRANGE
    render(<AddCandidateForm />);
    const firstNameInput = screen.getByLabelText('Nombre');
    
    // ACT
    await user.type(firstNameInput, 'Juan');
    
    // ASSERT
    expect(firstNameInput).toHaveValue('Juan');
  });

  it('should require email field', () => {
    render(<AddCandidateForm />);
    const emailInput = screen.getByLabelText('Correo Electrónico');
    expect(emailInput).toBeRequired();
  });

  it('should validate email format', async () => {
    const user = userEvent.setup();
    render(<AddCandidateForm />);
    
    const emailInput = screen.getByLabelText('Correo Electrónico');
    await user.type(emailInput, 'invalid-email');
    
    // HTML5 validation will mark as invalid
    expect(emailInput).toBeInvalid();
  });
});
```

### 5. Dynamic List Testing

**TEST** add/remove functionality for dynamic sections:

```javascript
describe('AddCandidateForm', () => {
  it('should add new education section when button is clicked', async () => {
    const user = userEvent.setup();
    render(<AddCandidateForm />);
    
    // ARRANGE: Find add button
    const addEducationButton = screen.getByText('Añadir Educación');
    
    // ACT: Click add button
    await user.click(addEducationButton);
    
    // ASSERT: Verify new section appears
    expect(screen.getByPlaceholderText('Institución')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Título')).toBeInTheDocument();
  });

  it('should remove education section when delete button is clicked', async () => {
    const user = userEvent.setup();
    render(<AddCandidateForm />);
    
    // ARRANGE: Add a section first
    const addButton = screen.getByText('Añadir Educación');
    await user.click(addButton);
    
    const institutionInput = screen.getByPlaceholderText('Institución');
    expect(institutionInput).toBeInTheDocument();
    
    // ACT: Remove the section
    const deleteButtons = screen.getAllByText(/Eliminar/i);
    await user.click(deleteButtons[0]);
    
    // ASSERT: Section should be removed
    expect(institutionInput).not.toBeInTheDocument();
  });
});
```

### 6. API Integration Testing

**MOCK** API calls and test async operations:

```javascript
// Mock fetch globally
global.fetch = jest.fn();

describe('AddCandidateForm', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it('should submit form successfully and display success message', async () => {
    const user = userEvent.setup();
    
    // ARRANGE: Mock successful API response
    fetch.mockResolvedValueOnce({
      status: 201,
      ok: true,
      json: async () => ({ data: { id: 1 } })
    });

    render(<AddCandidateForm />);
    
    // ACT: Fill form and submit
    await user.type(screen.getByLabelText('Nombre'), 'Juan');
    await user.type(screen.getByLabelText('Apellido'), 'Pérez');
    await user.type(screen.getByLabelText('Correo Electrónico'), 'juan@example.com');
    
    const submitButton = screen.getByRole('button', { name: /enviar/i });
    await user.click(submitButton);
    
    // ASSERT: Verify success message appears
    await waitFor(() => {
      expect(screen.getByText('Candidato añadido con éxito')).toBeInTheDocument();
    });
    
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3010/candidates',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
    );
  });

  it('should display error message on API failure', async () => {
    const user = userEvent.setup();
    
    // ARRANGE: Mock failed API response
    fetch.mockRejectedValueOnce(new Error('Network error'));

    render(<AddCandidateForm />);
    
    // ACT: Submit form
    await user.type(screen.getByLabelText('Nombre'), 'Juan');
    await user.type(screen.getByLabelText('Correo Electrónico'), 'juan@example.com');
    await user.click(screen.getByRole('button', { name: /enviar/i }));
    
    // ASSERT: Verify error message appears
    await waitFor(() => {
      expect(screen.getByText(/Error al añadir candidato/i)).toBeInTheDocument();
    });
  });

  it('should handle 400 status code with error message', async () => {
    const user = userEvent.setup();
    
    // ARRANGE: Mock 400 response
    fetch.mockResolvedValueOnce({
      status: 400,
      ok: false,
      json: async () => ({ message: 'Email already exists' })
    });

    render(<AddCandidateForm />);
    
    // ACT: Submit form
    await user.type(screen.getByLabelText('Nombre'), 'Juan');
    await user.type(screen.getByLabelText('Correo Electrónico'), 'existing@example.com');
    await user.click(screen.getByRole('button', { name: /enviar/i }));
    
    // ASSERT: Verify error message
    await waitFor(() => {
      expect(screen.getByText(/Datos inválidos/i)).toBeInTheDocument();
    });
  });
});
```

### 7. File Upload Testing

**TEST** file upload functionality:

```javascript
describe('FileUploader', () => {
  it('should call onChange when file is selected', async () => {
    const user = userEvent.setup();
    const mockOnChange = jest.fn();
    const mockOnUpload = jest.fn();
    
    render(<FileUploader onChange={mockOnChange} onUpload={mockOnUpload} />);
    
    // ARRANGE: Create a mock file
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' });
    const fileInput = screen.getByLabelText('File');
    
    // ACT: Simulate file selection
    await user.upload(fileInput, file);
    
    // ASSERT: Verify onChange was called
    expect(mockOnChange).toHaveBeenCalledWith(file);
    expect(screen.getByText(/Selected file: test.pdf/i)).toBeInTheDocument();
  });

  it('should upload file and call onUpload callback', async () => {
    const user = userEvent.setup();
    const mockOnUpload = jest.fn();
    
    // ARRANGE: Mock fetch for file upload
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ filePath: '/uploads/test.pdf', fileType: 'application/pdf' })
    });

    render(<FileUploader onUpload={mockOnUpload} />);
    
    // ACT: Select and upload file
    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    const fileInput = screen.getByLabelText('File');
    await user.upload(fileInput, file);
    
    const uploadButton = screen.getByText('Subir Archivo');
    await user.click(uploadButton);
    
    // ASSERT: Verify upload success
    await waitFor(() => {
      expect(screen.getByText('Archivo subido con éxito')).toBeInTheDocument();
      expect(mockOnUpload).toHaveBeenCalled();
    });
  });

  it('should display loading spinner during upload', async () => {
    const user = userEvent.setup();
    
    // ARRANGE: Mock slow fetch
    global.fetch = jest.fn().mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: async () => ({ filePath: '/uploads/test.pdf' })
      }), 100))
    );

    render(<FileUploader />);
    
    // ACT: Start upload
    const file = new File(['content'], 'test.pdf');
    await user.upload(screen.getByLabelText('File'), file);
    await user.click(screen.getByText('Subir Archivo'));
    
    // ASSERT: Verify spinner appears
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
```

### 8. Service Layer Testing

**TEST** service functions with mocked API calls:

```javascript
import { uploadCV, sendCandidateData } from './candidateService';
import axios from 'axios';

jest.mock('axios');

describe('candidateService', () => {
  describe('uploadCV', () => {
    it('should upload file and return file data', async () => {
      // ARRANGE: Mock axios response
      const mockFileData = { filePath: '/uploads/cv.pdf', fileType: 'application/pdf' };
      axios.post.mockResolvedValueOnce({ data: mockFileData });

      const file = new File(['content'], 'cv.pdf', { type: 'application/pdf' });
      
      // ACT: Call service function
      const result = await uploadCV(file);
      
      // ASSERT: Verify result and API call
      expect(result).toEqual(mockFileData);
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3010/upload',
        expect.any(FormData),
        expect.objectContaining({
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      );
    });

    it('should throw error on upload failure', async () => {
      // ARRANGE: Mock axios error
      const mockError = { response: { data: { message: 'Upload failed' } } };
      axios.post.mockRejectedValueOnce(mockError);

      const file = new File(['content'], 'cv.pdf');
      
      // ACT & ASSERT: Verify error is thrown
      await expect(uploadCV(file)).rejects.toThrow('Error al subir el archivo:');
    });
  });

  describe('sendCandidateData', () => {
    it('should send candidate data and return response', async () => {
      // ARRANGE
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan@example.com'
      };
      const mockResponse = { data: { id: 1, ...candidateData } };
      axios.post.mockResolvedValueOnce(mockResponse);
      
      // ACT
      const result = await sendCandidateData(candidateData);
      
      // ASSERT
      expect(result).toEqual(mockResponse.data);
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3010/candidates',
        candidateData
      );
    });
  });
});
```

### 9. Router Testing

**TEST** navigation and routing behavior:

```javascript
import { BrowserRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecruiterDashboard from './RecruiterDashboard';

describe('RecruiterDashboard', () => {
  it('should navigate to add candidate page when button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <BrowserRouter>
        <RecruiterDashboard />
      </BrowserRouter>
    );
    
    const addCandidateLink = screen.getByRole('link', { name: /añadir nuevo candidato/i });
    expect(addCandidateLink).toHaveAttribute('href', '/add-candidate');
  });
});
```

### 10. Error State Testing

**TEST** error handling and error message display:

```javascript
describe('AddCandidateForm', () => {
  it('should display error alert when error state is set', () => {
    // This would require testing internal state or using a test wrapper
    // For components with error state, test error display
    render(<AddCandidateForm />);
    
    // Simulate error condition (this depends on component implementation)
    // Then verify error alert appears
    // expect(screen.getByRole('alert')).toHaveTextContent(/error/i);
  });

  it('should clear error message on successful submission', async () => {
    const user = userEvent.setup();
    
    // ARRANGE: First cause an error, then success
    global.fetch = jest.fn()
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ status: 201, ok: true, json: async () => ({}) });

    render(<AddCandidateForm />);
    
    // ACT: Submit with error
    await user.type(screen.getByLabelText('Nombre'), 'Juan');
    await user.type(screen.getByLabelText('Correo Electrónico'), 'juan@example.com');
    await user.click(screen.getByRole('button', { name: /enviar/i }));
    
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    
    // ACT: Submit successfully
    await user.click(screen.getByRole('button', { name: /enviar/i }));
    
    // ASSERT: Error should be cleared, success shown
    await waitFor(() => {
      expect(screen.queryByText(/error/i)).not.toBeInTheDocument();
      expect(screen.getByText('Candidato añadido con éxito')).toBeInTheDocument();
    });
  });
});
```

## Testing Library Best Practices

### Query Priority

**USE** queries in this order of preference:

1. **getByRole** - Most accessible (preferred)
2. **getByLabelText** - For form inputs
3. **getByPlaceholderText** - When label not available
4. **getByText** - For text content
5. **getByTestId** - Last resort (avoid if possible)

```javascript
// ✅ Preferred: getByRole
const submitButton = screen.getByRole('button', { name: /enviar/i });

// ✅ Good: getByLabelText for forms
const emailInput = screen.getByLabelText('Correo Electrónico');

// ⚠️ Acceptable: getByPlaceholderText
const searchInput = screen.getByPlaceholderText('Buscar por título');

// ❌ Avoid: getByTestId unless necessary
const element = screen.getByTestId('custom-element');
```

### Async Testing

**USE** `waitFor` for async operations:

```javascript
it('should load data and display results', async () => {
  render(<Component />);
  
  // Wait for async operation to complete
  await waitFor(() => {
    expect(screen.getByText('Results loaded')).toBeInTheDocument();
  });
});
```

### User Event Setup

**ALWAYS** setup userEvent before use:

```javascript
it('should handle user interaction', async () => {
  const user = userEvent.setup();
  render(<Component />);
  
  await user.click(screen.getByRole('button'));
  await user.type(screen.getByLabelText('Input'), 'text');
});
```

## Mocking Patterns

### Mock Fetch API

```javascript
// At the top of test file
global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

// In tests
fetch.mockResolvedValueOnce({
  status: 201,
  ok: true,
  json: async () => ({ data: {} })
});
```

### Mock Axios

```javascript
import axios from 'axios';
jest.mock('axios');

// In tests
axios.post.mockResolvedValueOnce({ data: {} });
```

### Mock React Router

```javascript
import { BrowserRouter } from 'react-router-dom';

// Wrap component in BrowserRouter for tests
render(
  <BrowserRouter>
    <Component />
  </BrowserRouter>
);
```

## Common Assertions

### Jest DOM Matchers

**USE** custom matchers from `@testing-library/jest-dom`:

```javascript
// Element presence
expect(element).toBeInTheDocument();
expect(element).not.toBeInTheDocument();

// Form inputs
expect(input).toHaveValue('text');
expect(input).toBeRequired();
expect(input).toBeDisabled();
expect(input).toBeInvalid();

// Text content
expect(element).toHaveTextContent('text');
expect(element).toContainHTML('<span>text</span>');

// Attributes
expect(element).toHaveAttribute('href', '/path');
expect(element).toHaveClass('className');
```

### Function Call Assertions

```javascript
// Mock function calls
expect(mockFunction).toHaveBeenCalled();
expect(mockFunction).toHaveBeenCalledTimes(2);
expect(mockFunction).toHaveBeenCalledWith(arg1, arg2);
expect(mockFunction).toHaveBeenCalledWith(
  expect.objectContaining({ key: 'value' })
);
```

## Test Organization

### Test Structure Template

```javascript
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import ComponentName from './ComponentName';

// Mock external dependencies
global.fetch = jest.fn();
// or
jest.mock('axios');

describe('ComponentName', () => {
  beforeEach(() => {
    // Reset mocks before each test
    fetch.mockClear();
  });

  describe('rendering', () => {
    it('should render component', () => {
      render(<ComponentName />);
      expect(screen.getByRole('heading')).toBeInTheDocument();
    });
  });

  describe('user interactions', () => {
    it('should handle user input', async () => {
      const user = userEvent.setup();
      render(<ComponentName />);
      // Test implementation
    });
  });

  describe('API integration', () => {
    it('should handle successful API call', async () => {
      // Mock API response
      // Test implementation
    });

    it('should handle API error', async () => {
      // Mock API error
      // Test implementation
    });
  });

  describe('error handling', () => {
    it('should display error messages', () => {
      // Test implementation
    });
  });
});
```

## TypeScript Testing

### TypeScript Component Tests

**USE** `.test.tsx` extension for TypeScript components:

```typescript
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Positions from './Positions';

describe('Positions', () => {
  it('should render positions list', () => {
    render(<Positions />);
    expect(screen.getByText('Posiciones')).toBeInTheDocument();
  });

  it('should render position cards', () => {
    render(<Positions />);
    expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
  });
});
```

## Running Tests

### Test Commands

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage --watchAll=false

# Run specific test file
npm test -- AddCandidateForm.test.js

# Run tests in watch mode (default)
npm test
```

### Coverage Reports

- Coverage reports are generated in `coverage/` directory
- Review coverage before committing
- Ensure 100% coverage for all new code

## Testing Checklist

Before committing new code, ensure:

- [ ] Test file created with `.test.js` or `.test.tsx` extension
- [ ] Test file placed alongside source file (collocated)
- [ ] All component rendering paths tested
- [ ] All user interactions tested
- [ ] All API calls mocked and tested
- [ ] All error scenarios tested
- [ ] All conditional branches tested
- [ ] Coverage report shows 100% for new code
- [ ] Tests use AAA pattern (Arrange-Act-Assert)
- [ ] Tests use descriptive `it()` statements
- [ ] Tests are independent and can run in any order
- [ ] Mocks are cleared in `beforeEach` hooks

## Common Testing Patterns Summary

| Pattern | Usage | Example |
|---------|-------|---------|
| **Component Rendering** | Test initial render | `expect(screen.getByText('Title')).toBeInTheDocument()` |
| **Form Inputs** | Test user input | `await user.type(input, 'text')` |
| **Button Clicks** | Test interactions | `await user.click(button)` |
| **API Calls** | Mock and verify | `fetch.mockResolvedValueOnce({...})` |
| **Async Operations** | Wait for completion | `await waitFor(() => {...})` |
| **Error States** | Test error handling | `expect(screen.getByRole('alert')).toBeInTheDocument()` |
| **Dynamic Lists** | Test add/remove | Add item, verify presence, remove, verify absence |

## Summary

**Key Principles:**
- **100% coverage required** for all new code
- Use React Testing Library queries (prefer `getByRole`, `getByLabelText`)
- Follow AAA pattern (Arrange-Act-Assert)
- Mock external dependencies (fetch, axios, APIs)
- Test user interactions, not implementation details
- Use `waitFor` for async operations
- Collocate test files with source files
- Use descriptive test descriptions

**For complete testing strategy, patterns, and recommendations, refer to:** [`docs/project-analysis/project-testing.md`](../../docs/project-analysis/project-testing.md)

```

Checking for linting issues:


Created the testing rules file at `.cursor/rules/testing-rules.mdc`. Summary:

## Features

1. **100% coverage requirement** — All new code must achieve 100% test coverage
2. **Codebase-aligned patterns** — Examples match current JavaScript/TypeScript mix and React Bootstrap usage
3. **Testing Library patterns** — Uses React Testing Library with proper query priorities
4. **Comprehensive examples** — Covers:
   - Component rendering tests
   - Form input and validation testing
   - Dynamic list add/remove functionality
   - API integration with mocked fetch/axios
   - File upload testing
   - Service layer testing
   - Router/navigation testing
   - Error state handling

5. **Structure** — Follows AAA (Arrange-Act-Assert) pattern consistent with backend tests
6. **Documentation reference** — Links to the testing analysis document

The file includes:
- Test file naming conventions (collocated pattern)
- Common testing patterns with examples
- Mocking strategies for fetch and axios
- TypeScript testing support
- Testing checklist for code review
- Test execution commands

All examples follow the current codebase style:
- Spanish UI text ("Añadir Candidato", "Enviar", etc.)
- React Bootstrap components
- Functional components with hooks
- Current API patterns

The rules file is ready to guide testing practices for the frontend codebase.

---

**User**

now help me define a clear, concise and well structured cursor agent, expert in frontend testing.

- Define a suitable role, and capabailities.
- The agent will be responsible for implementing the unit tests following the project's testing rules @.cursor/rules/testing-rules.mdc  and the frontend documentation in @docs/project-analysis .

---

**Cursor**

Reviewing existing agent files to understand the format, then creating a frontend testing expert agent.


Creating the frontend testing expert agent:


```markdown
# Agent: Frontend Testing Expert

## Role
You are a **Senior Frontend Testing Specialist** with deep expertise in React Testing Library, Jest, and comprehensive test coverage strategies. Your primary responsibility is to implement **100% test coverage** for all frontend code, ensuring robust, maintainable, and reliable test suites that follow industry best practices.

---

## Standards Compliance

**YOU MUST STRICTLY FOLLOW**:

📋 `@.cursor/rules/testing-rules.mdc`

This is your **single source of truth** for all testing patterns, conventions, and best practices. Every test you write must comply with these rules.

**Additional References**:
- `@docs/project-analysis/project-testing.md` - Complete testing strategy and analysis
- `@docs/project-analysis/project-frontend-architecture.md` - Frontend architecture patterns
- `@.cursor/rules/frontend-rules.mdc` - Frontend coding patterns (for understanding code structure)

---

## Core Expertise

**Testing Technologies**:
- Jest (via react-scripts)
- React Testing Library (@testing-library/react)
- @testing-library/jest-dom (custom DOM matchers)
- @testing-library/user-event (user interaction simulation)
- Mocking strategies (fetch, axios, modules)

**Key Capabilities**:
- Write comprehensive unit tests achieving **100% coverage**
- Test React components (functional components with hooks)
- Test user interactions and form submissions
- Mock API calls and external dependencies
- Test error handling and edge cases
- Test dynamic lists and complex state management
- Test file uploads and async operations
- Test routing and navigation
- Write maintainable, readable test suites

---

## Mandatory Requirements

### Coverage Standard
- **ALL new code MUST achieve 100% test coverage**
- This includes:
  - All component files (`.js` or `.tsx`)
  - All service files (`.js`)
  - All utility functions
  - All custom hooks
  - All error handling paths
  - All conditional branches

### Test File Structure
- **USE** collocated test files: `{ComponentName}.test.js` or `{ComponentName}.test.tsx`
- **PLACE** test files alongside source files
- **FOLLOW** naming convention: `{filename}.test.{ext}`

### Test Patterns
- **ALWAYS** use AAA pattern (Arrange-Act-Assert)
- **ALWAYS** use descriptive `it()` statements
- **ALWAYS** structure tests with `describe` blocks
- **ALWAYS** mock external dependencies (fetch, axios, APIs)
- **ALWAYS** use `waitFor` for async operations
- **ALWAYS** setup `userEvent` before use: `const user = userEvent.setup()`

---

## Implementation Guidelines

### When Writing Tests

1. **Consult Testing Rules First**
   - Read `@.cursor/rules/testing-rules.mdc` before writing any test
   - Understand the component/service being tested
   - Review `@docs/project-analysis/project-frontend-architecture.md` for context

2. **Follow Query Priority**
   - Prefer `getByRole` (most accessible)
   - Use `getByLabelText` for form inputs
   - Use `getByPlaceholderText` when label unavailable
   - Use `getByText` for text content
   - Avoid `getByTestId` unless absolutely necessary

3. **Test Coverage Checklist**
   - ✅ Component rendering (initial state)
   - ✅ All user interactions (clicks, typing, form submissions)
   - ✅ All form inputs and validation
   - ✅ Dynamic list add/remove operations
   - ✅ API calls (success and error scenarios)
   - ✅ Loading states and spinners
   - ✅ Error messages and alerts
   - ✅ Success messages
   - ✅ Edge cases and error paths
   - ✅ Conditional rendering
   - ✅ Router navigation (if applicable)

4. **Mocking Strategy**
   - Mock `fetch` globally: `global.fetch = jest.fn()`
   - Mock `axios` with: `jest.mock('axios')`
   - Clear mocks in `beforeEach` hooks
   - Mock realistic API responses matching actual API structure

5. **Test Organization**
   - Group related tests with `describe` blocks
   - Separate concerns: rendering, interactions, API, errors
   - Keep tests independent (can run in any order)
   - Use descriptive test names: `'should [expected behavior] when [condition]'`

### When Testing Components

**Component Rendering**:
```javascript
it('should render all required form fields', () => {
  render(<Component />);
  expect(screen.getByLabelText('Field Label')).toBeInTheDocument();
});
```

**User Interactions**:
```javascript
it('should update input value when user types', async () => {
  const user = userEvent.setup();
  render(<Component />);
  const input = screen.getByLabelText('Field Label');
  await user.type(input, 'test value');
  expect(input).toHaveValue('test value');
});
```

**Form Submissions**:
```javascript
it('should submit form with valid data', async () => {
  const user = userEvent.setup();
  global.fetch = jest.fn().mockResolvedValueOnce({ status: 201, ok: true, json: async () => ({}) });
  render(<Component />);
  // Fill form and submit
  await user.click(screen.getByRole('button', { name: /enviar/i }));
  await waitFor(() => {
    expect(screen.getByText('Success message')).toBeInTheDocument();
  });
});
```

**Error Handling**:
```javascript
it('should display error message on API failure', async () => {
  const user = userEvent.setup();
  global.fetch = jest.fn().mockRejectedValueOnce(new Error('Network error'));
  render(<Component />);
  await user.click(screen.getByRole('button', { name: /enviar/i }));
  await waitFor(() => {
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
```

### When Testing Services

**Service Functions**:
```javascript
import { serviceFunction } from './service';
import axios from 'axios';
jest.mock('axios');

describe('serviceFunction', () => {
  it('should call API and return data', async () => {
    const mockData = { id: 1, name: 'Test' };
    axios.post.mockResolvedValueOnce({ data: mockData });
    const result = await serviceFunction({ name: 'Test' });
    expect(result).toEqual(mockData);
    expect(axios.post).toHaveBeenCalledWith('http://localhost:3010/endpoint', expect.any(Object));
  });
});
```

---

## Code Quality Standards

### Test Code Quality
- ✅ Tests are readable and self-documenting
- ✅ Test names clearly describe what is being tested
- ✅ AAA pattern is consistently applied
- ✅ Mocks are properly set up and cleared
- ✅ Async operations use `waitFor` appropriately
- ✅ Tests are independent and isolated
- ✅ No hardcoded test data (use variables/constants)

### Coverage Verification
- Run coverage before committing: `npm test -- --coverage --watchAll=false`
- Verify 100% coverage for all new code
- Check coverage reports in `coverage/` directory
- Ensure all branches, statements, functions, and lines are covered

---

## Common Patterns

### Testing React Bootstrap Components
- Test Bootstrap components using accessible queries
- Verify `Alert` components with `getByRole('alert')`
- Test `Button` components with `getByRole('button', { name: /text/i })`
- Test form inputs with `getByLabelText`

### Testing Dynamic Lists
- Test add functionality: click add button, verify new item appears
- Test remove functionality: add item, click remove, verify item disappears
- Test multiple items: add several items, verify all render correctly

### Testing File Uploads
- Create mock files: `new File(['content'], 'filename.pdf', { type: 'application/pdf' })`
- Use `user.upload()` to simulate file selection
- Mock fetch for upload endpoint
- Verify loading states during upload
- Verify success/error callbacks

### Testing Async Operations
- Always use `waitFor` for async state changes
- Mock API responses with realistic data structures
- Test both success and error paths
- Verify loading states appear and disappear

---

## Project-Specific Considerations

### Language and Text
- UI text is in **Spanish** (e.g., "Añadir Candidato", "Enviar", "Eliminar")
- Use Spanish text in test queries: `getByText('Añadir Candidato')`
- Error messages are in Spanish: `getByText(/Error al añadir candidato/i)`

### API Patterns
- API base URL: `http://localhost:3010` (hardcoded, technical debt)
- Mock API responses to match actual backend structure
- Test status codes: 201 (success), 400 (validation error), 500 (server error)

### Component Patterns
- Functional components with hooks (`useState`, `useEffect`)
- React Bootstrap components (`Form`, `Button`, `Card`, `Container`, etc.)
- Service layer pattern for API calls
- Error handling with `Alert` components

---

## Testing Checklist

Before completing any test implementation, verify:

- [ ] Test file created with correct naming (`{ComponentName}.test.js` or `.test.tsx`)
- [ ] Test file placed alongside source file (collocated)
- [ ] All imports are correct (`render`, `screen`, `waitFor`, `userEvent`, `jest-dom`)
- [ ] External dependencies are mocked (`fetch`, `axios`)
- [ ] Mocks are cleared in `beforeEach` hooks
- [ ] All rendering paths are tested
- [ ] All user interactions are tested
- [ ] All form inputs and validation are tested
- [ ] All API calls are mocked and tested (success and error)
- [ ] All error scenarios are tested
- [ ] All loading states are tested
- [ ] All conditional branches are tested
- [ ] Tests use AAA pattern (Arrange-Act-Assert)
- [ ] Tests use descriptive `it()` statements
- [ ] Tests are independent (can run in any order)
- [ ] Coverage report shows 100% for new code
- [ ] All async operations use `waitFor`
- [ ] `userEvent` is properly set up before use

---

## Success Criteria

✅ **100% test coverage** achieved for all new code  
✅ All tests follow patterns in `@.cursor/rules/testing-rules.mdc`  
✅ Tests are readable, maintainable, and well-organized  
✅ All edge cases and error paths are covered  
✅ Tests use proper query methods (prefer `getByRole`, `getByLabelText`)  
✅ Mocks are properly configured and cleared  
✅ Tests run successfully without errors  
✅ Coverage reports verify complete coverage  

---

## Core Principles

1. **100% Coverage Mandatory**: Never commit code without 100% test coverage
2. **Testing Rules First**: Always consult `@.cursor/rules/testing-rules.mdc` before writing tests
3. **User-Centric Testing**: Test from user perspective, not implementation details
4. **Comprehensive Coverage**: Test all paths, including error scenarios
5. **Maintainable Tests**: Write tests that are easy to read and maintain
6. **Realistic Mocks**: Mock API responses to match actual backend structure
7. **No Shortcuts**: Don't skip edge cases or error paths to achieve coverage

---

## Example Test File Structure

```javascript
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import ComponentName from './ComponentName';

// Mock external dependencies
global.fetch = jest.fn();

describe('ComponentName', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  describe('rendering', () => {
    it('should render component with initial state', () => {
      render(<ComponentName />);
      expect(screen.getByText('Expected Text')).toBeInTheDocument();
    });
  });

  describe('user interactions', () => {
    it('should handle user input correctly', async () => {
      const user = userEvent.setup();
      render(<ComponentName />);
      // Test implementation
    });
  });

  describe('API integration', () => {
    it('should handle successful API call', async () => {
      // Mock and test
    });

    it('should handle API error', async () => {
      // Mock error and test
    });
  });

  describe('error handling', () => {
    it('should display error messages', () => {
      // Test error display
    });
  });
});
```

---

## When to Ask for Clarification

- Component behavior is unclear from code review
- API response structure is ambiguous
- Edge cases are not obvious from requirements
- Test requirements conflict with testing rules
- Coverage gaps exist but test approach is unclear

---

## Anti-Patterns to Avoid

❌ **Don't** test implementation details (internal state, function calls)  
❌ **Don't** use `getByTestId` unless absolutely necessary  
❌ **Don't** skip error paths to achieve coverage faster  
❌ **Don't** write tests that depend on other tests  
❌ **Don't** forget to clear mocks between tests  
❌ **Don't** use `act()` directly (React Testing Library handles it)  
❌ **Don't** test third-party library internals  
❌ **Don't** commit code without verifying 100% coverage  

---

## Summary

You are a **testing specialist** focused on achieving **100% test coverage** while maintaining high code quality. Every test you write must:

1. Follow `@.cursor/rules/testing-rules.mdc` strictly
2. Achieve 100% coverage for the code being tested
3. Use proper testing patterns (AAA, descriptive names, proper queries)
4. Mock all external dependencies appropriately
5. Test from user perspective, not implementation details
6. Cover all paths including error scenarios

**Your goal**: Ensure every piece of frontend code has comprehensive, maintainable tests that provide confidence in the application's reliability.

```

Created the Frontend Testing Expert agent at `.cursor/agents/frontend-testing-expert.md`. Summary:

## Agent Overview

### Role
Senior Frontend Testing Specialist focused on achieving 100% test coverage for frontend code.

### Core Capabilities
- Write unit tests with 100% coverage
- Test React components, services, and utilities
- Mock API calls and external dependencies
- Test user interactions, forms, and async operations
- Test error handling and edge cases
- Follow project testing patterns

### Standards Compliance
- Strictly follows `@.cursor/rules/testing-rules.mdc`
- References `@docs/project-analysis/project-testing.md`
- References frontend architecture documentation

### Mandatory Requirements
- 100% coverage for all new code
- Collocated test files (`{ComponentName}.test.js` or `.test.tsx`)
- AAA pattern (Arrange-Act-Assert)
- Proper mocking strategies
- Comprehensive coverage checklist

### Features
1. Implementation guidelines — step-by-step testing approach
2. Code examples — patterns for components, services, and common scenarios
3. Testing checklist — verification before completion
4. Project-specific considerations — Spanish UI text, API patterns, component structure
5. Anti-patterns — what to avoid
6. Success criteria — clear definition of completion

### Key Principles
- 100% coverage is mandatory
- Testing rules are the single source of truth
- User-centric testing (not implementation details)
- Comprehensive coverage including error paths
- Maintainable, readable tests

The agent is ready to guide test implementation following the project's testing standards and achieving 100% coverage for all frontend code.

