# Frontend Architecture

## Overview

The frontend is a **React application** built with **TypeScript** using **Create React App** as the build toolchain. The application serves as the user interface for recruiters to manage candidates and positions in the LTI talent tracking system. It runs on **port 3000** and communicates with the backend API on port 3010.

## Technology Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | ^18.3.1 | UI library |
| **TypeScript** | ^4.9.5 | Type-safe JavaScript |
| **React DOM** | ^18.3.1 | React rendering for web |
| **Create React App** | 5.0.1 | Build toolchain and development server |

### UI Framework and Styling

| Library | Version | Purpose |
|---------|---------|---------|
| **React Bootstrap** | ^2.10.2 | UI component library |
| **Bootstrap** | ^5.3.3 | CSS framework |
| **React Bootstrap Icons** | ^1.11.4 | Icon library |

### Additional Libraries

| Library | Purpose |
|---------|---------|
| **React Router DOM** | ^6.23.1 | Client-side routing |
| **React DatePicker** | ^6.9.0 | Date input component |
| **dotenv** | ^16.4.5 | Environment variable management |
| **web-vitals** | ^2.1.4 | Performance monitoring |

### Testing Libraries

| Library | Purpose |
|---------|---------|
| **@testing-library/react** | ^13.4.0 | React component testing |
| **@testing-library/jest-dom** | ^5.17.0 | Custom Jest matchers for DOM |
| **@testing-library/user-event** | ^13.5.0 | User interaction simulation |

### Development Tools

- **React Scripts**: Webpack, Babel, ESLint configuration bundled with CRA
- **TypeScript Compiler**: Type checking and compilation

## Project Structure

```
frontend/
├── public/              # Static assets
│   ├── index.html       # HTML template
│   ├── favicon.ico      # Favicon
│   ├── logo192.png      # PWA icon
│   ├── manifest.json    # PWA manifest
│   └── robots.txt       # SEO configuration
├── src/
│   ├── components/      # React components
│   │   ├── AddCandidateForm.js
│   │   ├── FileUploader.js
│   │   ├── Positions.tsx
│   │   └── RecruiterDashboard.js
│   ├── services/        # API service layer
│   │   └── candidateService.js
│   ├── assets/          # Images and static resources
│   │   └── lti-logo.png
│   ├── App.tsx          # Root component (default CRA)
│   ├── App.css          # App-level styles
│   ├── index.tsx        # Application entry point
│   ├── index.css        # Global styles
│   ├── logo.svg         # React logo (default)
│   ├── react-app-env.d.ts  # TypeScript declarations
│   └── reportWebVitals.ts  # Performance reporting
├── package.json         # Dependencies and scripts
└── tsconfig.json        # TypeScript configuration
```

## Folder and Component Structure

### Organization Pattern

**Current State**: Flat component structure with basic organization

```
src/
├── components/   # All UI components (mixed .js and .tsx)
├── services/     # API communication layer
└── assets/       # Static resources
```

**Observation**: Mixed JavaScript (`.js`) and TypeScript (`.tsx`) files—inconsistent language usage across the codebase.

### Component Overview

#### 1. **RecruiterDashboard** (`RecruiterDashboard.js`)

**Purpose**: Landing page for recruiters with navigation to main features

**Type**: Page/Container Component

**Features**:
- Displays LTI logo
- Navigation cards for:
  - Adding new candidates
  - Viewing positions
- Uses React Router for navigation

**Dependencies**:
- `react-bootstrap` (Container, Row, Col, Card, Button)
- `react-router-dom` (Link)

**Routes**:
- Links to `/add-candidate`
- Links to `/positions`

**UI Pattern**: Card-based dashboard layout

---

#### 2. **AddCandidateForm** (`AddCandidateForm.js`)

**Purpose**: Form for creating new candidates with education and work experience

**Type**: Form Component (Stateful)

**State Management**:
```javascript
const [candidate, setCandidate] = useState({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  educations: [],
  workExperiences: [],
  cv: null
});
const [error, setError] = useState('');
const [successMessage, setSuccessMessage] = useState('');
```

**Key Features**:
- **Personal Information**: Name, email, phone, address inputs
- **Dynamic Sections**: Add/remove multiple education and work experience entries
- **File Upload**: CV upload via `FileUploader` component
- **Date Pickers**: React DatePicker for start/end dates
- **Validation**: Client-side validation with error messaging
- **API Integration**: POST to `/candidates` endpoint

**User Flow**:
1. Fill personal information
2. Upload CV (optional)
3. Add education entries (with date pickers)
4. Add work experience entries (with date pickers)
5. Submit form
6. Display success/error message

**Form Submission**:
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  // Format dates to YYYY-MM-DD
  // POST to http://localhost:3010/candidates
  // Handle 201/400/500 responses
};
```

**Observations**:
- Dates stored as Date objects, converted to ISO string format before submission
- Hardcoded API URL (`http://localhost:3010`) - should use environment variable
- Uses `fetch` API directly (no axios or custom HTTP client)

---

#### 3. **Positions** (`Positions.tsx`)

**Purpose**: Display and filter job positions

**Type**: Page/List Component

**Data Source**: Mock data (hardcoded in component)

```typescript
const mockPositions: Position[] = [
  { title: 'Senior Backend Engineer', manager: 'John Doe', deadline: '2024-12-31', status: 'Abierto' },
  { title: 'Junior Android Engineer', manager: 'Jane Smith', deadline: '2024-11-15', status: 'Contratado' },
  { title: 'Product Manager', manager: 'Alex Jones', deadline: '2024-07-31', status: 'Borrador' }
];
```

**Features**:
- **Position Cards**: Display title, manager, deadline, status
- **Filter Controls** (UI only, not functional):
  - Search by title
  - Filter by date
  - Filter by status
  - Filter by manager
- **Action Buttons**: "Ver proceso" (View Process), "Editar" (Edit)

**Status Badge Colors**:
- `Abierto` (Open): Warning (yellow)
- `Contratado` (Hired): Success (green)
- `Borrador` (Draft): Secondary (gray)
- `Cerrado` (Closed): Warning (yellow)

**Observations**:
- **Not integrated with backend API** - uses static mock data
- Filter inputs are non-functional (UI placeholders)
- Action buttons have no event handlers
- TypeScript typed with `Position` interface

---

#### 4. **FileUploader** (`FileUploader.js`)

**Purpose**: Handle CV file uploads to the backend

**Type**: Form Component (Stateful)

**State**:
```javascript
const [file, setFile] = useState(null);
const [message, setMessage] = useState('');
```

**Functionality**:
- File input for selecting PDF/DOCX files
- Upload button triggers POST to `/upload` endpoint
- Returns file path and type to parent component via `onUpload` callback
- Displays success/error messages

**API Integration**:
```javascript
const formData = new FormData();
formData.append('file', file);

const response = await fetch('http://localhost:3010/upload', {
  method: 'POST',
  body: formData
});

const data = await response.json();
onUpload(data); // { filePath, fileType }
```

**Observations**:
- Hardcoded API URL
- Uses `FormData` for multipart/form-data upload
- Error handling for non-200 responses

---

#### 5. **App** (`App.tsx`)

**Purpose**: Root application component

**Current State**: Default Create React App template (not customized)

**Content**: Displays React logo and "Learn React" link

**Observation**: **App.tsx is not the actual entry point for the application** - the routes and main UI logic are likely configured elsewhere or this is the default file not yet integrated with the actual app components.

---

#### 6. **index.tsx**

**Purpose**: Application bootstrap and rendering

**Functionality**:
```typescript
const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Features**:
- Uses React 18 `createRoot` API
- Strict Mode enabled for development checks
- Web Vitals performance monitoring integrated

---

### Service Layer

#### **candidateService.js**

**Purpose**: Centralized API communication for candidate operations **(Inferred - file exists but not analyzed)**

**Expected Functions**:
- `addCandidate()`
- `getCandidateById()`
- `updateCandidateStage()`

**Pattern**: Service layer abstraction for API calls

**Observation**: Service layer exists but not fully utilized—components make direct `fetch` calls

---

## Routing Strategy

### Router: React Router v6

**Configuration** **(Inferred from component navigation)**:

Likely routes based on component structure:
```typescript
<Routes>
  <Route path="/" element={<RecruiterDashboard />} />
  <Route path="/add-candidate" element={<AddCandidateForm />} />
  <Route path="/positions" element={<Positions />} />
</Routes>
```

**Navigation Pattern**: Declarative with `<Link>` components

**Observations**:
- No route configuration file visible in provided structure
- **Inferred**: Router setup likely in App.tsx or a separate routing file not analyzed
- No protected routes (no authentication)

---

## State Management

### Current Approach: **Local Component State**

**Strategy**: React's `useState` hook for component-level state management

**Examples**:
```javascript
// AddCandidateForm
const [candidate, setCandidate] = useState({ ... });

// FileUploader
const [file, setFile] = useState(null);
```

**Characteristics**:
- No global state management library (Redux, MobX, Zustand)
- State isolated to individual components
- No state sharing between components
- Form state managed locally

**Observations**:
- **Sufficient for current application size**
- No complex state dependencies between components
- If app grows, consider:
  - Context API for shared state (user session, global settings)
  - Redux/Zustand for complex state management
  - React Query for server state caching

---

## Data Fetching Strategy

### Current Approach: **Direct Fetch API Calls**

**Pattern**: Components make HTTP requests directly using browser `fetch` API

**Example**:
```javascript
const res = await fetch('http://localhost:3010/candidates', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(candidateData)
});

if (res.status === 201) {
  setSuccessMessage('Candidato añadido con éxito');
}
```

**Characteristics**:
- No HTTP client library (axios, ky)
- No request/response interceptors
- No centralized error handling
- Hardcoded API URLs

**Data Fetching Patterns Observed**:

| Pattern | Component | Approach |
|---------|-----------|----------|
| **POST on Submit** | AddCandidateForm | Form submission triggers API call |
| **File Upload** | FileUploader | FormData multipart upload |
| **Mock Data** | Positions | Static data, no API integration |
| **No Background Fetching** | All | No data loading on mount |

**Limitations**:
- No loading states for API calls
- No retry logic
- No caching of API responses
- No optimistic updates

**Recommendations** **(Inferred)**:
- Extract API calls to service layer
- Add loading/error state management
- Implement global error handling
- Consider React Query or SWR for data fetching and caching
- Use environment variables for API base URL

---

## Styling and Design System

### Approach: **Bootstrap with React Bootstrap Components**

**CSS Framework**: Bootstrap 5.3.3
- Grid system (Container, Row, Col)
- Utility classes
- Responsive design

**Component Library**: React Bootstrap
- Pre-built components: Button, Card, Form, Alert
- Consistent styling across components

**Custom Styles**:
- `App.css`: App-level styles
- `index.css`: Global styles
- **Observation**: Minimal custom CSS, heavily relies on Bootstrap

**Design Patterns**:
- **Card-based layouts**: Dashboard cards, position cards
- **Form layouts**: Two-column forms with validation
- **Shadow effects**: `.shadow`, `.shadow-sm` classes for depth
- **Spacing**: Bootstrap margin/padding utilities (`mt-4`, `mb-3`)

**Color Scheme** **(Inferred from Bootstrap)**:
- Primary: Blue (buttons, links)
- Warning: Yellow (open positions, alerts)
- Success: Green (hired status)
- Danger: Red (delete actions)
- Secondary: Gray (draft status)

**Responsive Design**:
- Bootstrap grid system for responsive columns
- `Col md={6}` patterns for medium+ screen sizes
- Mobile-first approach (Bootstrap default)

---

## TypeScript Usage

### Current State: **Partial TypeScript Adoption**

**TypeScript Files**:
- `App.tsx`
- `Positions.tsx`
- `index.tsx`
- Type definition files (`.d.ts`)

**JavaScript Files**:
- `AddCandidateForm.js`
- `FileUploader.js`
- `RecruiterDashboard.js`
- `candidateService.js`

**Type Definitions**:
```typescript
// Positions.tsx
type Position = {
  title: string;
  manager: string;
  deadline: string;
  status: 'Abierto' | 'Contratado' | 'Cerrado' | 'Borrador';
};
```

**Observations**:
- **Inconsistent language adoption** - mixed JS and TS files
- No shared type definitions for API models
- No interfaces for props
- **Recommendation**: Migrate all components to TypeScript for type safety

---

## Performance Considerations

### Current State

**Optimizations Present**:
- React 18's concurrent features (enabled by default)
- React.StrictMode for development warnings
- Code splitting via Create React App (automatic)

**Performance Monitoring**:
- Web Vitals integration in `reportWebVitals.ts`
- Metrics: CLS, FID, FCP, LCP, TTFB

**Missing Optimizations**:
- No React.memo() usage (prevent unnecessary re-renders)
- No useMemo/useCallback for expensive computations
- No lazy loading for routes
- No image optimization
- No component code splitting beyond CRA defaults

**Bundle Size** **(Inferred)**:
- Bootstrap CSS: ~200KB (uncompressed)
- React Bootstrap: ~100KB
- React Router: ~40KB
- **Recommendation**: Analyze with webpack-bundle-analyzer

---

## Maintainability Considerations

### Strengths

1. **Component-Based Architecture**: Modular, reusable components
2. **Bootstrap Consistency**: Unified design system
3. **Service Layer Pattern**: `candidateService.js` shows intent to abstract API calls
4. **TypeScript Adoption**: Some components use TypeScript

### Weaknesses

1. **Inconsistent Language**: Mixed JS and TS files
2. **Hardcoded API URLs**: No environment configuration
3. **Direct Fetch Calls**: Violates separation of concerns
4. **Mock Data in Components**: Positions component uses hardcoded data
5. **No Error Boundaries**: Unhandled errors crash entire app
6. **Minimal Code Splitting**: Beyond CRA defaults
7. **No Component Documentation**: No PropTypes or TypeScript interfaces

### Recommendations

1. **Migrate to TypeScript**: Convert all `.js` files to `.tsx`
2. **Environment Configuration**:
   ```typescript
   const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';
   ```
3. **Centralize API Calls**: Expand service layer
   ```typescript
   // services/api.ts
   export const api = {
     candidates: {
       create: (data) => fetch(`${API_BASE_URL}/candidates`, ...),
       getById: (id) => fetch(`${API_BASE_URL}/candidates/${id}`, ...)
     }
   };
   ```
4. **Add Error Boundaries**: Graceful error handling
5. **Loading States**: User feedback during API calls
6. **Form Validation Library**: Formik or React Hook Form
7. **State Management**: Context API for shared state
8. **Testing**: Add component tests (infrastructure exists)

---

## Build and Deployment

### Scripts

```json
{
  "start": "react-scripts start",     // Dev server on port 3000
  "build": "react-scripts build",     // Production build
  "test": "jest --config jest.config.js",
  "eject": "react-scripts eject"      // Expose CRA configuration
}
```

### Build Output

**Production Build**:
- Optimized bundle in `build/` directory
- Minified and uglified JavaScript
- CSS extracted and minified
- Service worker for PWA **(Inferred from manifest.json)**

**Environment Configuration**:
- `.env` files for environment variables
- `REACT_APP_*` prefix for public variables

---

## Accessibility (a11y)

**Current State**: **Minimal consideration**

**Observations**:
- Semantic HTML from React Bootstrap components
- No ARIA labels visible
- No keyboard navigation testing
- No screen reader testing

**Recommendations**:
- Add ARIA labels to interactive elements
- Test keyboard navigation
- Add focus management for modal/form interactions
- Use semantic HTML consistently

---

## Progressive Web App (PWA)

**Configured**: Yes

**Evidence**:
- `manifest.json` with app metadata
- Icons (logo192.png) for install prompt
- Service worker infrastructure **(Inferred, not explicitly visible)**

**Capabilities** **(Inferred)**:
- Installable as standalone app
- Offline support (with service worker)
- App icon and splash screen

---

## Internationalization (i18n)

**Current State**: **Spanish language hardcoded**

**Examples**:
- "Añadir Candidato" (Add Candidate)
- "Educación" (Education)
- Button labels in Spanish

**Observations**:
- No i18n library (react-i18next, react-intl)
- Single language support
- **Inferred**: Targeting Spanish-speaking users

---

## Summary

The frontend is a **functional React application** with a focus on **recruiter workflows** for candidate and position management. It leverages **Bootstrap** for rapid UI development and **React Router** for navigation. The architecture is **simple and pragmatic**, suitable for a small-to-medium application.

### Key Strengths
- Modern React 18 with hooks
- Clean component structure
- Bootstrap for consistent design
- Service layer pattern initiated

### Areas for Improvement
- Inconsistent TypeScript adoption (mixed JS/TS)
- Direct API calls in components (violates separation)
- Hardcoded configuration (API URLs)
- Missing loading/error states
- Mock data in production code (Positions component)
- No global state management
- Limited testing implementation

The frontend demonstrates **solid fundamentals** but would benefit from **architectural refinements** for scalability, maintainability, and production readiness.







