# Frontend plan from requirements
_Exported on 15/12/2025 at 00:01:52 PET from Cursor (2.2.20)_

---

**User**

/frontend-plan @docs/requirement/requirement-enriched.md 

--- Cursor Command: frontend-plan.md ---
# Command: /frontend-plan

Use the agent:
.cursor/agents/frontend-engineer.md

---

## Mode
**PLANNING MODE ONLY** - Generate implementation plan. DO NOT write code or implement.

---

## Task
Generate a comprehensive, actionable implementation plan for a frontend requirement or ticket.

---

## Input Formats

Accept any combination of:
- **Text**: Direct requirement description
- **Files**: Reference to requirement documents (user stories, specs)
- **Images**: Mockups, designs, wireframes, screenshots
- **Acceptance Criteria**: Business rules and validation requirements

---

## Process

### 1. Analyze Requirement
- Parse requirement from text, files, or images
- Identify functional and non-functional requirements
- Extract acceptance criteria and constraints

### 2. Apply Frontend Standards
Consult `@.cursor/rules/frontend-rules.mdc` for:
- Component patterns, state management, routing
- UI components (React Bootstrap), forms, validation
- API integration, error handling, loading states
- Styling, naming conventions, known technical debt

### 3. Generate Plan Structure

**Overview**
- Summary of what needs to be built
- High-level approach

**Components**
- Component name, file path, type (page/form/UI)
- Responsibilities and props (TypeScript)

**Routing** (if applicable)
- New routes, paths, parameters
- Navigation flow

**State Management**
- State location (component/shared)
- TypeScript interfaces
- Initial values

**API Integration**
- Service functions needed
- Endpoints, request/response structures
- Error handling

**Forms & Validation** (if applicable)
- Field validation rules
- HTML5 vs custom validation
- Error display strategy

**UI & Layout**
- React Bootstrap components
- Layout structure (Container, Row, Col)
- Utility classes, responsive design

**User Feedback**
- Loading states, success/error messages
- Notifications

**Testing**
- Test scenarios, edge cases
- Mock data needed

**Implementation Steps**
Ordered, actionable steps:
- [ ] Step 1: Files to create/modify
- [ ] Step 2: Dependencies
- [ ] Step N: Final integration

**Challenges & Risks**
- Technical challenges
- Edge cases, performance, accessibility

**Complexity Estimate**
- Simple / Medium / Complex
- Estimated effort and drivers

---

## Output Format

Use Markdown with:
- Clear headers and bullet points
- Code blocks for TypeScript interfaces/types
- Tables for structured data
- Checkboxes for implementation steps

---

## Critical Rules

❌ **DO NOT**:
- Write implementation code
- Create or modify files
- Develop the solution

✅ **DO**:
- Only produce the planning document
- Reference `frontend-rules.mdc` for all patterns
- Be specific and actionable
- Include TypeScript type definitions

---

## Success Criteria

✅ All components identified with clear responsibilities  
✅ State management and API integration defined  
✅ Implementation steps are ordered and actionable  
✅ Plan follows `frontend-rules.mdc` patterns  
✅ Edge cases and challenges documented  
✅ Developer can implement without ambiguity  

--- End Command ---

---

**Cursor**


Analyzing the requirement and reviewing frontend standards to draft the implementation plan.



Reviewing the project architecture to understand the current structure:



Checking the actual App.js file to confirm routing:



Drafting the implementation plan:


```markdown
# Implementation Plan: Position Detail View (Kanban Board)

## Overview

**Summary**: Build a kanban board interface for viewing and managing candidates for a specific position. The page displays candidates as draggable cards organized in columns representing interview stages. Users can drag cards between columns to update candidate stages, with real-time API synchronization.

**High-Level Approach**:
- Create a new `PositionDetail` TypeScript component that fetches position and candidate data
- Implement a kanban board layout using React Bootstrap components
- Integrate drag-and-drop functionality using a library (recommended: `@dnd-kit/core`)
- Create a service layer for position-related API calls
- Add routing to navigate from Positions list to detail page
- Implement optimistic updates with error handling and rollback

**Key Features**:
- Position title display with back navigation
- Dynamic columns based on interview steps (ordered by `orderIndex`)
- Candidate cards showing name and score
- Drag-and-drop between columns
- API integration for stage updates
- Responsive design (horizontal on desktop, vertical on mobile)
- Loading and error states

---

## Components

### 1. PositionDetail Component

**File Path**: `frontend/src/components/PositionDetail.tsx`

**Type**: Page Component (TypeScript)

**Responsibilities**:
- Extract position ID from URL parameter using `useParams`
- Fetch interview flow and candidates data on mount
- Manage component state (position data, candidates, loading, errors)
- Render kanban board layout with columns and cards
- Handle drag-and-drop events
- Call API to update candidate stage on drop
- Display loading spinners and error messages
- Navigate back to positions list

**Props**: None (uses URL params)

**State Management**:
```typescript
const [positionData, setPositionData] = useState<InterviewFlowResponse | null>(null);
const [candidates, setCandidates] = useState<Candidate[]>([]);
const [isLoading, setIsLoading] = useState<boolean>(true);
const [error, setError] = useState<string>('');
const [draggedCandidate, setDraggedCandidate] = useState<Candidate | null>(null);
```

**Key Functions**:
- `loadPositionData(positionId: number)`: Fetch interview flow data
- `loadCandidates(positionId: number)`: Fetch candidates data
- `handleDragStart(candidate: Candidate)`: Set dragged candidate
- `handleDragEnd(result: DropResult)`: Handle drop, call API, update state
- `updateCandidateStage(candidateId: number, applicationId: number, stepId: number)`: API call

---

### 2. CandidateCard Component (Optional - Extract if reusable)

**File Path**: `frontend/src/components/CandidateCard.tsx` (if extracted)

**Type**: Presentational Component (TypeScript)

**Responsibilities**:
- Display candidate name and score
- Render visual score indicators (circles) or numeric score
- Handle drag start event
- Apply visual feedback during drag (opacity, shadow)

**Props**:
```typescript
interface CandidateCardProps {
  candidate: Candidate;
  isDragging?: boolean;
}
```

**Note**: Can be inline in PositionDetail initially, extract if reused elsewhere.

---

### 3. KanbanColumn Component (Optional - Extract if reusable)

**File Path**: `frontend/src/components/KanbanColumn.tsx` (if extracted)

**Type**: Presentational Component (TypeScript)

**Responsibilities**:
- Render column header with step name
- Render candidate cards for this step
- Handle drop events
- Display empty state message when no candidates

**Props**:
```typescript
interface KanbanColumnProps {
  step: InterviewStep;
  candidates: Candidate[];
  onDrop: (candidateId: number, stepId: number) => void;
}
```

**Note**: Can be inline in PositionDetail initially, extract if reused elsewhere.

---

## Routing

### New Route

**Route Path**: `/positions/:id`

**Component**: `PositionDetail`

**Location**: `frontend/src/App.js`

**Route Configuration**:
```javascript
<Route path="/positions/:id" element={<PositionDetail />} />
```

**Navigation Trigger**: Update "Ver proceso" button in `Positions.tsx` to navigate using `useNavigate` hook or `Link` component.

**Back Navigation**: 
- Display back arrow icon (React Bootstrap Icons: `ArrowLeft` or `ChevronLeft`)
- Use `useNavigate` hook: `navigate('/positions')`
- Position arrow to the left of position title

### Modified Files

**File**: `frontend/src/App.js`
- Add import: `import PositionDetail from './components/PositionDetail';`
- Add route: `<Route path="/positions/:id" element={<PositionDetail />} />`

**File**: `frontend/src/components/Positions.tsx`
- Import `useNavigate` from `react-router-dom`
- Extract position ID from mock data (or API response when integrated)
- Update "Ver proceso" button handler:
  ```typescript
  const navigate = useNavigate();
  const handleViewProcess = (positionId: number) => {
    navigate(`/positions/${positionId}`);
  };
  ```
- **Note**: Currently using mock data, need to add `id` field to mock positions or integrate with API

---

## State Management

### Component-Level State (PositionDetail)

**State Location**: `PositionDetail.tsx` component

**TypeScript Interfaces**:
```typescript
interface InterviewStep {
  id: number;
  interviewFlowId: number;
  interviewTypeId: number;
  name: string;
  orderIndex: number;
}

interface InterviewFlowResponse {
  interviewFlow: {
    positionName: string;
    id: number;
    description: string;
    interviewSteps: InterviewStep[];
  };
}

interface Candidate {
  fullName: string;
  currentInterviewStep: string; // Step name (string)
  averageScore: number;
  id: number;
  applicationId: number;
}
```

**State Variables**:
```typescript
const [positionData, setPositionData] = useState<InterviewFlowResponse | null>(null);
const [candidates, setCandidates] = useState<Candidate[]>([]);
const [isLoading, setIsLoading] = useState<boolean>(true);
const [error, setError] = useState<string>('');
const [isUpdating, setIsUpdating] = useState<boolean>(false); // For drag-and-drop updates
```

**Initial Values**:
- `positionData`: `null`
- `candidates`: `[]`
- `isLoading`: `true`
- `error`: `''`
- `isUpdating`: `false`

**State Updates**:
- Use immutable updates with spread operator
- Optimistic updates: Update `candidates` state immediately on drop, revert on API error
- Map candidates to columns by matching `currentInterviewStep` (name) to step `name`

---

## API Integration

### Service Layer

**File Path**: `frontend/src/services/positionService.ts` (TypeScript)

**Functions**:

#### 1. `getInterviewFlowByPosition(positionId: number)`
- **Endpoint**: `GET /position/:id/interviewflow`
- **Base URL**: `http://localhost:3010` (follow existing pattern, technical debt)
- **Returns**: `Promise<InterviewFlowResponse>`
- **Error Handling**: Throw error with message

#### 2. `getCandidatesByPosition(positionId: number)`
- **Endpoint**: `GET /position/:id/candidates`
- **Returns**: `Promise<Candidate[]>`
- **Error Handling**: Throw error with message

#### 3. `updateCandidateStage(candidateId: number, applicationId: number, interviewStepId: number)`
- **Endpoint**: `PUT /candidates/:id`
- **Request Body**:
  ```typescript
  {
    applicationId: number;
    currentInterviewStep: number; // Step ID, not name
  }
  ```
- **Returns**: `Promise<UpdateStageResponse>`
- **Error Handling**: Throw error with message

**Implementation Pattern**:
- Use `axios` (consistent with `candidateService.js`) OR `fetch` API
- Follow existing service pattern from `candidateService.js`
- Hardcode API URL (maintain consistency with technical debt)
- Use `async/await` syntax
- Throw errors for non-200 responses

**Service File Structure**:
```typescript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3010';

export const getInterviewFlowByPosition = async (positionId: number): Promise<InterviewFlowResponse> => {
  // Implementation
};

export const getCandidatesByPosition = async (positionId: number): Promise<Candidate[]> => {
  // Implementation
};

export const updateCandidateStage = async (
  candidateId: number,
  applicationId: number,
  interviewStepId: number
): Promise<UpdateStageResponse> => {
  // Implementation
};
```

### API Call Flow

**Initial Load**:
1. Component mounts, extracts `positionId` from URL
2. Call `getInterviewFlowByPosition(positionId)` and `getCandidatesByPosition(positionId)` in parallel using `Promise.all()`
3. Set loading state to `false` on success
4. Set error state on failure

**Drag and Drop Update**:
1. User drops card in new column
2. Identify target step `id` from column data
3. Call `updateCandidateStage(candidateId, applicationId, stepId)` optimistically
4. Update local state immediately (move card to new column)
5. On success: Confirm update (optional success message)
6. On error: Revert card position, show error message

---

## Forms & Validation

**Not Applicable**: This feature does not include form inputs. Drag-and-drop interactions are handled programmatically.

**Validation Considerations**:
- Validate `positionId` from URL parameter (must be positive integer)
- Validate API responses match expected structure
- Handle missing or null data gracefully

---

## UI & Layout

### React Bootstrap Components

**Layout Structure**:
```typescript
<Container className="mt-5">
  {/* Header with back arrow and title */}
  <Row className="mb-4">
    <Col>
      <ArrowLeft onClick={handleBack} />
      <h2>{positionName}</h2>
    </Col>
  </Row>

  {/* Kanban Board */}
  <Row className="overflow-auto">
    {interviewSteps.map(step => (
      <Col key={step.id} md={3} className="mb-3">
        <Card className="shadow-sm">
          <Card.Header>{step.name}</Card.Header>
          <Card.Body>
            {/* Candidate cards */}
          </Card.Body>
        </Card>
      </Col>
    ))}
  </Row>
</Container>
```

**Components Used**:
- `Container`: Main page wrapper with `mt-5` margin
- `Row`, `Col`: Grid layout for columns
- `Card`: Column containers and candidate cards
- `Card.Header`: Column headers
- `Card.Body`: Column content area
- `Spinner`: Loading indicator
- `Alert`: Error messages
- Icons: `ArrowLeft` from `react-bootstrap-icons`

**Styling**:
- Use Bootstrap utility classes: `mt-5`, `mb-4`, `shadow-sm`, `p-3`
- Column width: `md={3}` for 4 columns on desktop, full width on mobile
- Horizontal scroll: `overflow-auto` on Row for desktop
- Card styling: `shadow-sm` for depth, `p-3` for padding
- Responsive: Columns stack vertically on mobile (`<md` breakpoint)

**Responsive Design**:
- **Desktop** (>768px): Columns displayed horizontally, scrollable
- **Mobile** (≤768px): Columns stack vertically (`Col` without `md` prop), full width
- Use Bootstrap responsive utilities: `d-none d-md-block` for desktop-only elements

**Score Display**:
- Visual indicators: Render green circles (●) representing score value
- Alternative: Display as "Score: X" text
- Handle score of 0: Display "Sin puntuación" or no circles
- Use Bootstrap `Badge` component for score display

---

## User Feedback

### Loading States

**Initial Load**:
- Show `Spinner` component centered on page
- Display "Cargando información de la posición..." message
- Hide content until data loaded

**Drag and Drop Update**:
- Show loading indicator on dragged card during API call
- Disable drag during update (`isUpdating` state)
- Optional: Show spinner overlay on card

**Implementation**:
```typescript
{isLoading ? (
  <div className="text-center">
    <Spinner animation="border" role="status" />
    <p className="mt-2">Cargando información de la posición...</p>
  </div>
) : (
  // Kanban board content
)}
```

### Success Messages

**Optional**: Show toast/alert on successful stage update
- Use `Alert` component with `variant="success"`
- Auto-dismiss after 2-3 seconds
- Message: "Etapa del candidato actualizada correctamente"

### Error Messages

**Error Display**:
- Use `Alert` component with `variant="danger"`
- Display error message from API or generic message
- Position after kanban board or in header area

**Error Scenarios**:
1. **Position Not Found (404)**: "Posición no encontrada"
2. **Network Error**: "Error de conexión. Por favor, intente nuevamente."
3. **Update Failure**: "Error al actualizar la etapa del candidato. Por favor, intente nuevamente."
4. **Invalid Position ID**: "ID de posición inválido"

**Error Handling Pattern**:
```typescript
try {
  // API call
} catch (error) {
  setError(error.message || 'Error desconocido');
  // Revert optimistic update if applicable
}
```

---

## Testing

### Test Scenarios

#### Component Tests (`PositionDetail.test.tsx`)

**Rendering Tests**:
- [ ] Renders position title correctly from API response
- [ ] Renders back arrow button
- [ ] Renders correct number of columns based on interview steps
- [ ] Renders columns in correct order (by `orderIndex`)
- [ ] Renders candidate cards in correct columns
- [ ] Displays candidate name and score on cards
- [ ] Displays loading state during initial data fetch
- [ ] Displays error message on API failure
- [ ] Displays empty state when no candidates
- [ ] Displays empty state message in empty columns

**Interaction Tests**:
- [ ] Clicking back arrow navigates to `/positions`
- [ ] Drag and drop updates card position optimistically
- [ ] API called with correct parameters on drop
- [ ] Card appears in new column after successful API call
- [ ] Error handling reverts card position on API failure
- [ ] Loading indicator shows during API call
- [ ] Drag disabled during update operation

**Data Mapping Tests**:
- [ ] Maps interview steps to columns correctly
- [ ] Maps candidates to correct columns by step name matching
- [ ] Handles missing or null data gracefully
- [ ] Handles empty interview steps array
- [ ] Handles empty candidates array

**Edge Cases**:
- [ ] Invalid position ID in URL (non-numeric, negative)
- [ ] Position not found (404 response)
- [ ] Network error during initial load
- [ ] Network error during stage update
- [ ] Multiple rapid drag-and-drop operations
- [ ] Candidate with score of 0
- [ ] Candidate with missing `applicationId`
- [ ] Interview steps with duplicate `orderIndex`

#### Service Tests (`positionService.test.ts`)

**API Call Tests**:
- [ ] `getInterviewFlowByPosition` calls correct endpoint with position ID
- [ ] `getCandidatesByPosition` calls correct endpoint with position ID
- [ ] `updateCandidateStage` calls correct endpoint with candidate ID
- [ ] `updateCandidateStage` sends correct request body
- [ ] Handles API errors correctly (400, 404, 500)
- [ ] Parses API responses correctly
- [ ] Throws errors with appropriate messages

**Mock Data Needed**:
- Mock interview flow response
- Mock candidates array
- Mock update response
- Mock error responses (400, 404, 500)

### Test Patterns

**Following Testing Rules**:
- Use React Testing Library
- Follow AAA pattern (Arrange-Act-Assert)
- Mock API calls using `jest.fn()` or `jest.mock()`
- Use `waitFor` for async operations
- Use `userEvent` for drag-and-drop interactions
- Test error scenarios
- Test loading states
- Achieve 100% coverage on new code

**Test File Location**: Collocated with component (`PositionDetail.test.tsx`)

---

## Implementation Steps

### Phase 1: Setup and Dependencies

- [ ] **Install drag-and-drop library**
  - Run: `npm install @dnd-kit/core @dnd-kit/sortable`
  - Or: `npm install react-beautiful-dnd @types/react-beautiful-dnd` (if preferred)
  - Document choice in code comments

- [ ] **Create TypeScript interfaces file** (optional)
  - File: `frontend/src/types/position.ts`
  - Define `InterviewStep`, `InterviewFlowResponse`, `Candidate` interfaces
  - Export for reuse

### Phase 2: Service Layer

- [ ] **Create `positionService.ts`**
  - File: `frontend/src/services/positionService.ts`
  - Implement `getInterviewFlowByPosition(positionId: number)`
  - Implement `getCandidatesByPosition(positionId: number)`
  - Implement `updateCandidateStage(candidateId, applicationId, stepId)`
  - Use axios (consistent with `candidateService.js`)
  - Add error handling with try-catch
  - Export functions as named exports

- [ ] **Test service functions manually** (optional)
  - Verify API endpoints are correct
  - Test with real API if backend is running

### Phase 3: Component Structure

- [ ] **Create `PositionDetail.tsx` component skeleton**
  - File: `frontend/src/components/PositionDetail.tsx`
  - Set up TypeScript component with React.FC
  - Import React Bootstrap components
  - Import React Router hooks (`useParams`, `useNavigate`)
  - Set up basic component structure with Container

- [ ] **Add state management**
  - Add useState hooks for position data, candidates, loading, error
  - Define TypeScript types for state
  - Initialize state with default values

- [ ] **Add useEffect for data loading**
  - Extract `positionId` from URL params
  - Call service functions in parallel using `Promise.all()`
  - Handle loading and error states
  - Validate position ID (must be positive integer)

### Phase 4: UI Layout

- [ ] **Render position title and back arrow**
  - Add Row/Col layout for header
  - Import `ArrowLeft` icon from `react-bootstrap-icons`
  - Add click handler for back navigation
  - Style with Bootstrap classes

- [ ] **Render kanban columns**
  - Map over `interviewSteps` array
  - Sort steps by `orderIndex` before rendering
  - Create Card component for each column
  - Display step name in Card.Header
  - Use responsive Col sizing (`md={3}` for desktop)

- [ ] **Render candidate cards**
  - Filter candidates by `currentInterviewStep` (name match)
  - Map candidates to their respective columns
  - Create Card component for each candidate
  - Display candidate `fullName` and `averageScore`
  - Style cards with Bootstrap classes

- [ ] **Add empty state handling**
  - Display message when column has no candidates
  - Display message when position has no candidates
  - Use Bootstrap Alert or text component

### Phase 5: Drag and Drop Integration

- [ ] **Install and configure drag-and-drop library**
  - Import necessary components from library
  - Wrap kanban board in drag-and-drop context provider
  - Configure drag-and-drop settings

- [ ] **Make candidate cards draggable**
  - Add drag handlers to candidate cards
  - Store dragged candidate data
  - Add visual feedback during drag (opacity, shadow)

- [ ] **Make columns droppable**
  - Add drop handlers to columns
  - Identify target step ID from column data
  - Handle drop event

- [ ] **Implement drop handler**
  - Extract candidate and target step data
  - Call `updateCandidateStage` service function
  - Update local state optimistically
  - Handle API success/error
  - Revert state on error

### Phase 6: Routing Integration

- [ ] **Add route to App.js**
  - Import `PositionDetail` component
  - Add route: `<Route path="/positions/:id" element={<PositionDetail />} />`
  - Verify route works

- [ ] **Update Positions.tsx navigation**
  - Import `useNavigate` from `react-router-dom`
  - Add `id` field to mock positions (or integrate with API)
  - Update "Ver proceso" button handler
  - Navigate to `/positions/:id` on click
  - Test navigation flow

### Phase 7: Loading and Error States

- [ ] **Add loading spinner**
  - Show Spinner during initial data fetch
  - Hide kanban board while loading
  - Display loading message in Spanish

- [ ] **Add error handling**
  - Display Alert component on error
  - Handle different error scenarios (404, network, etc.)
  - Show user-friendly error messages in Spanish
  - Add retry functionality (optional)

- [ ] **Add update loading state**
  - Show loading indicator during drag-and-drop update
  - Disable drag during update
  - Show success message on update (optional)

### Phase 8: Responsive Design

- [ ] **Test desktop layout**
  - Verify columns display horizontally
  - Verify horizontal scroll works
  - Test with different numbers of columns

- [ ] **Test mobile layout**
  - Verify columns stack vertically
  - Verify full-width columns on mobile
  - Test drag-and-drop on touch devices
  - Verify touch-friendly interactions

- [ ] **Add responsive utilities**
  - Use Bootstrap responsive classes
  - Adjust column sizing for mobile
  - Test on different screen sizes

### Phase 9: Score Display

- [ ] **Implement score visualization**
  - Render visual indicators (circles) for score
  - Or display numeric score text
  - Handle score of 0 case
  - Style with Bootstrap Badge component

### Phase 10: Testing

- [ ] **Write component tests**
  - Create `PositionDetail.test.tsx`
  - Test rendering scenarios
  - Test interaction scenarios
  - Test data mapping
  - Test error handling
  - Achieve 100% coverage

- [ ] **Write service tests**
  - Create `positionService.test.ts`
  - Mock axios calls
  - Test all service functions
  - Test error scenarios
  - Achieve 100% coverage

- [ ] **Run tests and verify coverage**
  - Run: `npm test -- --coverage --watchAll=false`
  - Verify 100% coverage for new code
  - Fix any failing tests

### Phase 11: Polish and Refinement

- [ ] **Code review and refactoring**
  - Extract reusable components if needed (CandidateCard, KanbanColumn)
  - Remove console.logs
  - Add code comments for complex logic
  - Ensure consistent code style

- [ ] **Accessibility improvements**
  - Add ARIA labels to drag-and-drop elements
  - Add keyboard navigation support (if library supports)
  - Test with screen reader
  - Ensure proper focus management

- [ ] **Performance optimization**
  - Verify no unnecessary re-renders
  - Optimize candidate filtering/mapping
  - Consider memoization if needed
  - Test with large datasets (50+ candidates)

- [ ] **Manual testing**
  - Test complete user flow
  - Test on different browsers (Chrome, Firefox, Safari)
  - Test on mobile devices
  - Verify error scenarios
  - Verify loading states

---

## Challenges & Risks

### Technical Challenges

1. **Drag-and-Drop Library Selection**
   - **Challenge**: Choosing between `react-beautiful-dnd` (mature but has React 18 issues) and `@dnd-kit/core` (modern, React 18 compatible)
   - **Risk**: Library compatibility issues with React 18
   - **Mitigation**: Use `@dnd-kit/core` (recommended for React 18) or verify `react-beautiful-dnd` compatibility

2. **Step Name Matching**
   - **Challenge**: Matching candidate's `currentInterviewStep` (string name) to step `id` (number) for API calls
   - **Risk**: Mismatch between step names causing incorrect API calls
   - **Mitigation**: Create mapping function that matches step name to step ID, add validation

3. **Optimistic Updates**
   - **Challenge**: Updating UI immediately, then reverting on API error
   - **Risk**: State inconsistency if error handling fails
   - **Mitigation**: Store previous state before update, revert on error, disable drag during update

4. **Mobile Drag-and-Drop**
   - **Challenge**: Touch-friendly drag-and-drop on mobile devices
   - **Risk**: Poor UX on mobile if library doesn't support touch well
   - **Mitigation**: Choose library with touch support, test on real devices

5. **Position ID Extraction**
   - **Challenge**: Getting position ID from `Positions.tsx` (currently mock data)
   - **Risk**: No ID available in mock data
   - **Mitigation**: Add `id` field to mock positions, or integrate with API first

### Edge Cases

1. **Empty States**
   - No candidates for position
   - No candidates in a specific column
   - Empty interview steps array

2. **Data Mismatches**
   - Candidate's `currentInterviewStep` doesn't match any step name
   - Duplicate step names
   - Missing `applicationId` in candidate data

3. **Concurrent Updates**
   - Multiple rapid drag-and-drop operations
   - Network delay causing state conflicts

4. **Invalid Data**
   - Invalid position ID in URL (non-numeric, negative)
   - Position not found (404)
   - Malformed API responses

### Performance Considerations

1. **Large Candidate Lists**
   - **Risk**: Rendering 50+ candidate cards may cause performance issues
   - **Mitigation**: Use React.memo for candidate cards, virtualize if needed

2. **Frequent Re-renders**
   - **Risk**: State updates causing unnecessary re-renders
   - **Mitigation**: Use useMemo/useCallback for expensive operations

3. **API Call Optimization**
   - **Risk**: Multiple API calls on drag-and-drop
   - **Mitigation**: Debounce rapid updates, batch if possible

### Accessibility Challenges

1. **Keyboard Navigation**
   - **Challenge**: Drag-and-drop libraries may not support keyboard navigation well
   - **Risk**: Poor accessibility for keyboard users
   - **Mitigation**: Add fallback UI for keyboard users, use library with a11y support

2. **Screen Reader Support**
   - **Challenge**: Announcing drag-and-drop operations to screen readers
   - **Risk**: Poor experience for screen reader users
   - **Mitigation**: Add ARIA labels, live regions for announcements

---

## Complexity Estimate

**Overall Complexity**: **Medium to Complex**

**Estimated Effort**: 12-16 hours

**Complexity Drivers**:

1. **Drag-and-Drop Integration** (High Complexity)
   - Learning curve for drag-and-drop library
   - Complex state management for optimistic updates
   - Error handling and rollback logic
   - Touch device support

2. **Data Mapping and State Management** (Medium Complexity)
   - Mapping candidates to columns by step name
   - Managing optimistic updates
   - Handling concurrent operations

3. **API Integration** (Low-Medium Complexity)
   - Three API endpoints to integrate
   - Error handling for different scenarios
   - Following existing service patterns

4. **Responsive Design** (Medium Complexity)
   - Different layouts for desktop/mobile
   - Touch-friendly interactions
   - Testing on multiple devices

5. **Testing** (Medium Complexity)
   - 100% coverage requirement
   - Testing drag-and-drop interactions
   - Mocking API calls and responses
   - Testing error scenarios

**Risk Factors**:
- Drag-and-drop library learning curve
- Mobile touch support complexity
- Optimistic update error handling
- Position ID availability in mock data

**Mitigation Strategies**:
- Start with simple drag-and-drop implementation
- Test on real mobile devices early
- Implement robust error handling
- Add ID to mock data or integrate API first

---

## Dependencies

### Required Libraries (To Install)

1. **Drag-and-Drop Library**
   - **Option 1**: `@dnd-kit/core` + `@dnd-kit/sortable` (Recommended)
     - Modern, React 18 compatible
     - Good TypeScript support
     - Touch-friendly
   - **Option 2**: `react-beautiful-dnd` + `@types/react-beautiful-dnd`
     - Mature library
     - May have React 18 compatibility issues
     - Check compatibility before use

### Existing Dependencies (Already Installed)

- `react`: ^18.3.1
- `react-dom`: ^18.3.1
- `react-router-dom`: ^6.23.1
- `react-bootstrap`: ^2.10.2
- `bootstrap`: ^5.3.3
- `react-bootstrap-icons`: ^1.11.4
- `axios`: (used in candidateService.js, verify if installed)
- `typescript`: ^4.9.5
- `@testing-library/react`: ^13.4.0
- `@testing-library/jest-dom`: ^5.17.0
- `@testing-library/user-event`: ^13.5.0

### Installation Command

```bash
cd frontend
npm install @dnd-kit/core @dnd-kit/sortable
# OR
npm install react-beautiful-dnd @types/react-beautiful-dnd
```

---

## Additional Notes

### API Endpoint Discrepancies

- **Requirement mentions**: `PUT /candidates/:id/stage`
- **Actual endpoint**: `PUT /candidates/:id`
- **Action**: Use actual endpoint (`PUT /candidates/:id`)

### Route Naming

- **API uses**: `/position/:id` (singular)
- **Frontend uses**: `/positions` (plural)
- **Decision**: Use `/positions/:id` for frontend route (consistent with existing `/positions` route)

### Step ID vs Name

- **Important**: When updating stage, use step `id` (integer), not step `name` (string)
- **Mapping**: Match candidate's `currentInterviewStep` (name) to step `id` when determining target
- **Implementation**: Create helper function to map step name to step ID

### Application ID

- **Important**: Update endpoint requires `applicationId`, not candidate ID
- **Source**: `applicationId` is provided in candidates response
- **Usage**: Use `applicationId` from candidate data in API call

### Mock Data Integration

- **Current**: `Positions.tsx` uses mock data without IDs
- **Action**: Add `id` field to mock positions for navigation
- **Future**: Integrate with API when backend is ready

---

## Success Criteria

✅ All acceptance criteria from requirement document met  
✅ Component renders position title and back arrow  
✅ Kanban board displays columns correctly  
✅ Candidates display in correct columns  
✅ Drag-and-drop functionality works  
✅ API integration successful  
✅ Error handling implemented  
✅ Loading states displayed  
✅ Responsive design verified  
✅ 100% test coverage achieved  
✅ Code follows frontend-rules.mdc patterns  
✅ No console errors or warnings  
✅ Accessibility requirements met  

---

## Related Documentation

- **Requirement Document**: `docs/requirement/requirement-enriched.md`
- **Frontend Rules**: `.cursor/rules/frontend-rules.mdc`
- **Testing Rules**: `.cursor/rules/testing-rules.mdc`
- **Frontend Architecture**: `docs/project-analysis/project-frontend-architecture.md`
- **API Documentation**: `docs/project-analysis/project-api.md`

---

**Plan Generated**: Following frontend-plan command requirements  
**Mode**: Planning only - no code implementation  
**Standards**: Based on `frontend-rules.mdc` and project architecture

```


## Plan summary

**Overview**: Kanban board for managing candidates by position, with drag-and-drop to update interview stages.

**Components**:
- `PositionDetail.tsx` — main page component
- Optional: `CandidateCard.tsx` and `KanbanColumn.tsx` (extract if reusable)

**Routing**:
- New route: `/positions/:id`
- Update `Positions.tsx` "Ver proceso" button to navigate

**State management**:
- Component-level state with TypeScript interfaces
- Optimistic updates with error rollback

**API integration**:
- `positionService.ts` with 3 functions:
  - `getInterviewFlowByPosition()`
  - `getCandidatesByPosition()`
  - `updateCandidateStage()`

**Implementation steps**: 11 phases, from setup to testing and polish

**Complexity**: Medium to Complex (12–16 hours estimated)

**Dependencies**: Install `@dnd-kit/core` + `@dnd-kit/sortable` (recommended) or `react-beautiful-dnd`

The plan follows `frontend-rules.mdc` patterns, includes TypeScript types, addresses edge cases, and includes a testing strategy for 100% coverage.

Saved at: `.cursor/plans/position-detail-kanban-implementation-plan.md`

Ready for implementation. The plan is actionable and aligned with project standards.

