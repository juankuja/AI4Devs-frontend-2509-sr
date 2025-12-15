# Requirements document enrichment
_Exported on 14/12/2025 at 23:59:06 PET from Cursor (2.2.20)_

---

**User**

/enrich-us @docs/requirement/requirement.md 

---

**Cursor**


Analyzing the requirement and enriching it with technical details. Reviewing the codebase to understand the architecture, models, and existing patterns.



Reviewing the existing Positions component and related files to understand the current implementation:



Checking routing structure and existing services:



Checking the update candidate stage endpoint details:



Creating the enriched user story with technical details:


```markdown
# User Story: Position Detail View (Kanban Board)

## Story ID
**US-001**: Position Detail View with Kanban Board

## User Story
**As a** recruiter  
**I want to** view and manage candidates for a specific position in a kanban board interface  
**So that** I can easily track candidate progress through interview stages and update their status by dragging cards between columns

---

## Context

The LTI system currently has a positions listing page (`/positions`) that displays all available job positions with filters. Each position card includes a "Ver proceso" (View Process) button that should navigate to a detailed view showing all candidates for that position.

---

## Functional Requirements

### 1. Navigation and Routing

#### 1.1 Route Configuration
- **Route Path**: `/positions/:id` or `/position/:id` (to be determined based on routing strategy)
- **Component**: `PositionDetail.tsx` (new component)
- **Navigation Trigger**: Click on "Ver proceso" button in `Positions.tsx` component

#### 1.2 Back Navigation
- Display a back arrow/button to the left of the position title
- Clicking the back arrow navigates to `/positions` (positions listing page)
- Use React Router's `useNavigate` hook or `Link` component

### 2. Data Loading

#### 2.1 Position Information
- **Endpoint**: `GET /position/:id/interviewflow`
- **Base URL**: `http://localhost:3010` (should use environment variable)
- **Response Structure**:
  ```json
  {
    "interviewFlow": {
      "positionName": "Senior backend engineer",
      "id": 1,
      "description": "Standard development interview process",
      "interviewSteps": [
        {
          "id": 1,
          "interviewFlowId": 1,
          "interviewTypeId": 1,
          "name": "Initial Screening",
          "orderIndex": 1
        },
        {
          "id": 2,
          "interviewFlowId": 1,
          "interviewTypeId": 2,
          "name": "Technical Interview",
          "orderIndex": 2
        }
      ]
    }
  }
  ```
- **Fields Used**:
  - `positionName`: Display as page title
  - `interviewSteps`: Array of steps, ordered by `orderIndex`
  - Each step contains: `id`, `name`, `orderIndex`

#### 2.2 Candidates Data
- **Endpoint**: `GET /position/:id/candidates`
- **Response Structure**:
  ```json
  [
    {
      "fullName": "Jane Smith",
      "currentInterviewStep": "Technical Interview",
      "averageScore": 4,
      "id": 1,
      "applicationId": 1
    },
    {
      "fullName": "Carlos García",
      "currentInterviewStep": "Initial Screening",
      "averageScore": 0,
      "id": 2,
      "applicationId": 2
    }
  ]
  ```
- **Fields Used**:
  - `fullName`: Display on candidate card
  - `currentInterviewStep`: Match step name to determine column placement
  - `averageScore`: Display score on card (format: show as number, handle 0 case)
  - `id`: Candidate ID (for API calls)
  - `applicationId`: Application ID (required for stage update)

#### 2.3 Loading States
- Show loading spinner/skeleton while fetching data
- Handle loading errors gracefully with error messages
- Load both endpoints in parallel using `Promise.all()` or `Promise.allSettled()`

### 3. Kanban Board Layout

#### 3.1 Column Structure
- Create one column per interview step from `interviewSteps` array
- Columns ordered by `orderIndex` (ascending)
- Column header displays step `name`
- Columns should be scrollable horizontally on desktop
- Columns stack vertically on mobile (responsive design)

#### 3.2 Candidate Cards
- Each candidate appears as a card in the column matching their `currentInterviewStep`
- **Card Content**:
  - Candidate full name (`fullName`)
  - Average score (`averageScore`)
    - Display format: "Score: X" or "Score: X.X" if decimal
    - If score is 0, display "Score: 0" or "No score yet"
- Cards should be draggable between columns
- Cards should have visual feedback during drag (opacity change, shadow)

#### 3.3 Empty State
- If a column has no candidates, display empty state message: "No candidates in this stage"
- If position has no candidates, display message: "No candidates for this position"

### 4. Drag and Drop Functionality

#### 4.1 Drag Implementation
- Use HTML5 Drag and Drop API or a library (recommend `react-beautiful-dnd` or `@dnd-kit/core`)
- Enable drag on candidate cards
- Enable drop zones on columns

#### 4.2 Drop Handling
- When a card is dropped in a new column:
  1. Identify the target interview step ID from the column's step data
  2. Call update API endpoint
  3. Update local state optimistically
  4. Handle API errors and revert if necessary

#### 4.3 Update API Call
- **Endpoint**: `PUT /candidates/:id`
- **Note**: The requirement mentions `/candidates/:id/stage`, but actual implementation uses `/candidates/:id`
- **Request Body**:
  ```json
  {
    "applicationId": 1,
    "currentInterviewStep": 3
  }
  ```
- **Path Parameter**: `:id` is the candidate ID (`id` from candidates response)
- **Request Fields**:
  - `applicationId`: Use `applicationId` from candidate data
  - `currentInterviewStep`: Use the `id` (not `name`) of the target interview step
- **Success Response** (`200 OK`):
  ```json
  {
    "message": "Candidate stage updated successfully",
    "data": {
      "id": 1,
      "positionId": 1,
      "candidateId": 1,
      "applicationDate": "2024-06-04T13:34:58.304Z",
      "currentInterviewStep": 3,
      "notes": null,
      "interviews": []
    }
  }
  ```
- **Error Handling**:
  - `400 Bad Request`: Invalid application ID or interview step format
  - `404 Not Found`: Application not found
  - `500 Internal Server Error`: Server error
  - Display error message to user, revert card position

### 5. UI/UX Requirements

#### 5.1 Visual Design
- Use Bootstrap/React Bootstrap components for consistency
- Position title displayed prominently at top
- Back arrow icon (use React Bootstrap Icons: `ArrowLeft` or `ChevronLeft`)
- Kanban columns with clear visual separation
- Cards with shadow and hover effects
- Responsive design: mobile-first approach

#### 5.2 Responsive Behavior
- **Desktop** (>768px): Columns displayed horizontally, scrollable
- **Mobile** (≤768px): Columns stack vertically, full width
- Touch-friendly drag and drop on mobile devices

#### 5.3 Accessibility
- Keyboard navigation support
- ARIA labels for drag and drop operations
- Screen reader announcements for stage changes
- Focus management during drag operations

---

## Technical Implementation Details

### Files to Create

1. **`frontend/src/components/PositionDetail.tsx`**
   - Main component for position detail view
   - TypeScript file (`.tsx`) for type safety
   - Manages state for position data, candidates, and loading/error states
   - Implements drag and drop logic

2. **`frontend/src/services/positionService.ts`** (or `.js` if not using TypeScript)
   - Service functions for position-related API calls
   - Functions:
     - `getInterviewFlowByPosition(positionId: number)`
     - `getCandidatesByPosition(positionId: number)`
     - `updateCandidateStage(candidateId: number, applicationId: number, interviewStepId: number)`

3. **`frontend/src/components/PositionDetail.test.tsx`**
   - Unit tests for PositionDetail component
   - 100% coverage required per testing rules

### Files to Modify

1. **`frontend/src/components/Positions.tsx`**
   - Add navigation to position detail page
   - Update "Ver proceso" button to navigate to `/positions/:id` or `/position/:id`
   - Extract position ID from mock data (or API response when integrated)
   - Use React Router's `Link` or `useNavigate` hook

2. **`frontend/src/App.tsx`** (or routing configuration file)
   - Add route for position detail page
   - Route: `<Route path="/positions/:id" element={<PositionDetail />} />` or similar
   - Ensure route parameter `:id` is accessible

3. **`frontend/package.json`** (if drag-and-drop library needed)
   - Add dependency for drag and drop library
   - Recommended: `react-beautiful-dnd` or `@dnd-kit/core`
   - Run `npm install` after adding

### Data Models and Types

#### TypeScript Interfaces (if using TypeScript)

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
  currentInterviewStep: string;
  averageScore: number;
  id: number;
  applicationId: number;
}

interface UpdateStageRequest {
  applicationId: number;
  currentInterviewStep: number;
}
```

### API Integration Details

#### Base URL Configuration
- **Current**: Hardcoded `http://localhost:3010`
- **Recommendation**: Use environment variable `REACT_APP_API_URL`
- **Fallback**: Default to `http://localhost:3010` if not set

#### Error Handling Strategy
- Network errors: Display user-friendly message
- API errors: Display error message from response
- Validation errors: Display specific field errors
- Use try-catch blocks and error boundaries

#### Loading Strategy
- Show loading state during initial data fetch
- Optimistic updates for drag and drop (update UI immediately)
- Revert on API error
- Show loading indicator during API call

---

## Acceptance Criteria

### AC1: Navigation
- [ ] Clicking "Ver proceso" button in Positions page navigates to position detail page
- [ ] Position detail page displays correct position based on URL parameter
- [ ] Back arrow navigates to positions listing page
- [ ] URL reflects current position ID (`/positions/:id`)

### AC2: Data Display
- [ ] Position title displays correctly from API response
- [ ] All interview steps display as columns, ordered by `orderIndex`
- [ ] All candidates display in correct columns based on `currentInterviewStep`
- [ ] Candidate cards show full name and average score
- [ ] Empty columns show appropriate empty state message
- [ ] Loading states display during data fetch

### AC3: Drag and Drop
- [ ] Candidate cards can be dragged between columns
- [ ] Visual feedback during drag (opacity, shadow)
- [ ] Dropping card in new column updates candidate stage via API
- [ ] Card appears in new column after successful API call
- [ ] Error handling reverts card position on API failure
- [ ] Loading indicator shows during API call

### AC4: Responsive Design
- [ ] Desktop view: Columns display horizontally
- [ ] Mobile view: Columns stack vertically
- [ ] Touch-friendly drag and drop on mobile
- [ ] Layout adapts to different screen sizes

### AC5: Error Handling
- [ ] Network errors display user-friendly message
- [ ] API errors display appropriate error message
- [ ] Invalid position ID shows "Position not found" message
- [ ] Failed drag and drop operations revert UI state

### AC6: Performance
- [ ] Initial page load completes within 2 seconds
- [ ] Drag and drop operations feel responsive (< 100ms feedback)
- [ ] No unnecessary re-renders
- [ ] API calls are debounced/throttled if needed

---

## Testing Requirements

### Unit Tests (100% Coverage Required)

#### Component Tests (`PositionDetail.test.tsx`)

1. **Rendering Tests**
   - [ ] Renders position title correctly
   - [ ] Renders back arrow button
   - [ ] Renders correct number of columns based on interview steps
   - [ ] Renders candidate cards in correct columns
   - [ ] Displays loading state during data fetch
   - [ ] Displays error message on API failure
   - [ ] Displays empty state when no candidates

2. **Interaction Tests**
   - [ ] Clicking back arrow navigates to positions page
   - [ ] Drag and drop updates card position
   - [ ] API called with correct parameters on drop
   - [ ] Error handling reverts position on API failure

3. **Data Mapping Tests**
   - [ ] Maps interview steps to columns correctly
   - [ ] Maps candidates to correct columns by step name
   - [ ] Handles missing or null data gracefully

#### Service Tests (`positionService.test.ts`)

1. **API Call Tests**
   - [ ] `getInterviewFlowByPosition` calls correct endpoint
   - [ ] `getCandidatesByPosition` calls correct endpoint
   - [ ] `updateCandidateStage` calls correct endpoint with correct body
   - [ ] Handles API errors correctly
   - [ ] Parses API responses correctly

### Integration Tests

1. **End-to-End Flow**
   - [ ] Navigate from positions list to detail page
   - [ ] Load and display position data
   - [ ] Drag candidate card to new column
   - [ ] Verify API call made
   - [ ] Verify UI updates correctly

### Test Patterns (Following Testing Rules)

- Use React Testing Library
- Follow AAA pattern (Arrange-Act-Assert)
- Mock API calls using `jest.fn()` or `jest.mock()`
- Use `waitFor` for async operations
- Use `userEvent` for user interactions
- Test error scenarios
- Test loading states

---

## Non-Functional Requirements

### Performance
- **Initial Load Time**: < 2 seconds for position with 50 candidates
- **Drag Response Time**: < 100ms visual feedback
- **API Call Timeout**: 10 seconds
- **Optimistic Updates**: Update UI immediately, sync with server asynchronously

### Security
- **Input Validation**: Validate position ID from URL parameter (must be positive integer)
- **XSS Prevention**: Sanitize candidate names and position titles before display
- **CORS**: Already configured for `http://localhost:3000`
- **Error Messages**: Don't expose sensitive information in error messages

### Accessibility
- **Keyboard Navigation**: Support keyboard navigation for drag and drop
- **Screen Readers**: ARIA labels for all interactive elements
- **Focus Management**: Maintain focus during drag operations
- **Color Contrast**: Meet WCAG AA standards for text contrast

### Browser Compatibility
- **Supported Browsers**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile Support**: iOS Safari, Chrome Mobile
- **Drag and Drop**: Use library that supports touch devices

### Maintainability
- **Code Organization**: Follow existing project structure
- **Type Safety**: Use TypeScript for new components
- **Error Handling**: Centralized error handling pattern
- **Code Comments**: Document complex logic
- **Consistent Styling**: Use Bootstrap/React Bootstrap components

---

## API Endpoint Specifications

### GET /position/:id/interviewflow

**Purpose**: Retrieve interview flow configuration for a position

**Path Parameters**:
- `id` (integer, required): Position ID

**Response** (`200 OK`):
```json
{
  "interviewFlow": {
    "positionName": "Senior backend engineer",
    "id": 1,
    "description": "Standard development interview process",
    "interviewSteps": [
      {
        "id": 1,
        "interviewFlowId": 1,
        "interviewTypeId": 1,
        "name": "Initial Screening",
        "orderIndex": 1
      }
    ]
  }
}
```

**Error Responses**:
- `404 Not Found`: Position not found
- `500 Internal Server Error`: Server error

**Fields Used**:
- `positionName`: Display as page title
- `interviewSteps`: Create columns, ordered by `orderIndex`
- `interviewSteps[].id`: Use for updating candidate stage
- `interviewSteps[].name`: Display as column header
- `interviewSteps[].orderIndex`: Sort columns

---

### GET /position/:id/candidates

**Purpose**: Retrieve all candidates for a position with their current stage and scores

**Path Parameters**:
- `id` (integer, required): Position ID

**Response** (`200 OK`):
```json
[
  {
    "fullName": "Jane Smith",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 4,
    "id": 1,
    "applicationId": 1
  }
]
```

**Error Responses**:
- `404 Not Found`: Position not found
- `500 Internal Server Error`: Server error

**Fields Used**:
- `fullName`: Display on candidate card
- `currentInterviewStep`: Match to column by step name
- `averageScore`: Display score (handle 0 case)
- `id`: Candidate ID for API calls
- `applicationId`: Required for stage update

**Note**: Response is an array, not an object. Handle empty array case.

---

### PUT /candidates/:id

**Purpose**: Update candidate's interview stage for a specific application

**Path Parameters**:
- `id` (integer, required): Candidate ID

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "applicationId": 1,
  "currentInterviewStep": 3
}
```

**Request Fields**:
- `applicationId` (integer, required): Application ID from candidate data
- `currentInterviewStep` (integer, required): Interview step ID (not name) of target column

**Success Response** (`200 OK`):
```json
{
  "message": "Candidate stage updated successfully",
  "data": {
    "id": 1,
    "positionId": 1,
    "candidateId": 1,
    "applicationDate": "2024-06-04T13:34:58.304Z",
    "currentInterviewStep": 3,
    "notes": null,
    "interviews": []
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid application ID or interview step format
- `404 Not Found`: Application not found
- `500 Internal Server Error`: Server error

**Important Notes**:
- `currentInterviewStep` must be the step `id` (integer), not the step `name` (string)
- Match candidate's `currentInterviewStep` (name) to column's step `id` when updating
- Use `applicationId` from candidate data, not candidate ID

---

## Data Flow

### Initial Load
1. User navigates to `/positions/:id`
2. Component extracts `id` from URL parameter
3. Component calls `getInterviewFlowByPosition(id)` and `getCandidatesByPosition(id)` in parallel
4. On success:
   - Store interview steps in state, sorted by `orderIndex`
   - Store candidates in state
   - Map candidates to columns by matching `currentInterviewStep` (name) to step `name`
5. Render kanban board with columns and cards

### Drag and Drop Flow
1. User drags candidate card
2. User drops card in target column
3. Component identifies target step `id` from column data
4. Component calls `updateCandidateStage(candidateId, applicationId, stepId)` optimistically
5. Update local state immediately (move card to new column)
6. On API success: Confirm update (optional: show success message)
7. On API error: Revert card position, show error message

### Error Scenarios
1. **Position Not Found**: Display "Position not found" message, provide link back to positions list
2. **Network Error**: Display "Unable to load position data. Please try again."
3. **Update Failure**: Revert card position, display "Failed to update candidate stage. Please try again."

---

## Dependencies

### Required Libraries
- **React Router DOM**: Already installed (`^6.23.1`)
- **React Bootstrap**: Already installed (`^2.10.2`)
- **Bootstrap**: Already installed (`^5.3.3`)
- **React Bootstrap Icons**: Already installed (`^1.11.4`)

### Recommended Libraries (To Install)
- **Drag and Drop**: 
  - Option 1: `react-beautiful-dnd` (`npm install react-beautiful-dnd @types/react-beautiful-dnd`)
  - Option 2: `@dnd-kit/core` (`npm install @dnd-kit/core @dnd-kit/sortable`)
- **HTTP Client**: 
  - Option 1: `axios` (already used in `candidateService.js`)
  - Option 2: Native `fetch` API (no installation needed)

### Environment Variables
- `REACT_APP_API_URL`: API base URL (default: `http://localhost:3010`)

---

## Design Mockups Reference

- **Desktop View**: Columns displayed horizontally, scrollable if needed
- **Mobile View**: Columns stack vertically, full width
- **Card Design**: Bootstrap Card component with shadow, hover effects
- **Back Arrow**: Left-aligned, clickable, uses Bootstrap Icons

---

## Open Questions / Clarifications Needed

1. **Route Path**: Should the route be `/positions/:id` or `/position/:id`? (Current API uses `/position/:id` but frontend uses `/positions` plural)
2. **Drag Library**: Which drag-and-drop library should be used? (`react-beautiful-dnd` vs `@dnd-kit/core`)
3. **Score Display**: Should scores be displayed as integers or allow decimals? (API returns number, could be decimal)
4. **Empty State**: Should empty columns be hidden or always visible?
5. **Position ID Source**: How to get position ID in `Positions.tsx`? (Currently using mock data, need to integrate with API)

---

## Implementation Checklist

### Phase 1: Setup and Routing
- [ ] Install drag-and-drop library
- [ ] Create `PositionDetail.tsx` component skeleton
- [ ] Add route to App.tsx or routing config
- [ ] Update `Positions.tsx` to navigate to detail page
- [ ] Create `positionService.ts` with API functions

### Phase 2: Data Loading
- [ ] Implement API calls in service
- [ ] Add loading states to component
- [ ] Add error handling
- [ ] Test API integration

### Phase 3: Kanban Board UI
- [ ] Render position title and back arrow
- [ ] Render columns from interview steps
- [ ] Render candidate cards in columns
- [ ] Style with Bootstrap
- [ ] Test responsive design

### Phase 4: Drag and Drop
- [ ] Implement drag functionality
- [ ] Implement drop functionality
- [ ] Implement API call on drop
- [ ] Add optimistic updates
- [ ] Add error handling and revert

### Phase 5: Testing
- [ ] Write unit tests for component (100% coverage)
- [ ] Write unit tests for service
- [ ] Test error scenarios
- [ ] Test responsive behavior
- [ ] Manual testing on different browsers

### Phase 6: Polish
- [ ] Add accessibility features
- [ ] Improve error messages
- [ ] Add loading indicators
- [ ] Code review and refactoring
- [ ] Documentation updates

---

## Related Documentation

- **Frontend Architecture**: `docs/project-analysis/project-frontend-architecture.md`
- **Backend Architecture**: `docs/project-analysis/project-backend-architecture.md`
- **Data Model**: `docs/project-analysis/project-data-model.md`
- **API Documentation**: `docs/project-analysis/project-api.md`
- **Testing Rules**: `.cursor/rules/testing-rules.mdc`

---

## Notes

- **API Endpoint Discrepancy**: The requirement mentions `PUT /candidates/:id/stage`, but the actual implementation uses `PUT /candidates/:id`. Use the actual endpoint.
- **Route Naming**: API uses `/position` (singular) but frontend may use `/positions` (plural). Ensure consistency.
- **Step ID vs Name**: When updating stage, use step `id` (integer), not step `name` (string). Match candidate's `currentInterviewStep` (name) to step `id` when determining target.
- **Application ID**: The update endpoint requires `applicationId`, which is provided in the candidates response. Use this value, not candidate ID.

---

## Definition of Done

- [ ] All acceptance criteria met
- [ ] Component implemented and tested
- [ ] 100% test coverage achieved
- [ ] Code reviewed and approved
- [ ] Documentation updated
- [ ] No console errors or warnings
- [ ] Responsive design verified on mobile and desktop
- [ ] Accessibility requirements met
- [ ] Performance requirements met
- [ ] Integration tested end-to-end

```


Checking for linting issues and verifying completeness:



Created an enriched user story document. Summary:

## Summary

Created an enriched user story that expands the original requirement with technical details needed for implementation.

### Enhancements

1. Functional requirements:
   - Navigation and routing details
   - Data loading strategy (parallel API calls)
   - Kanban board layout specifications
   - Drag and drop implementation details
   - UI/UX requirements

2. Technical specifications:
   - Files to create/modify (aligned with project structure)
   - TypeScript interfaces for type safety
   - API integration details using actual endpoints from codebase
   - Data flow diagrams

3. API endpoint details:
   - Corrected endpoint paths (using actual implementation)
   - Request/response structures
   - Field mappings and data transformations
   - Error handling specifications

4. Testing requirements:
   - 100% coverage requirement (per project testing rules)
   - Unit test specifications
   - Integration test scenarios
   - Test patterns following AAA structure

5. Non-functional requirements:
   - Performance targets (< 2s load time, < 100ms drag feedback)
   - Security considerations (input validation, XSS prevention)
   - Accessibility requirements (keyboard navigation, ARIA labels)
   - Browser compatibility

6. Implementation guidance:
   - Phase-by-phase implementation checklist
   - Dependencies to install
   - Code organization patterns
   - Error handling strategies

### Important corrections

- API endpoint: Requirement mentions `PUT /candidates/:id/stage`, but actual endpoint is `PUT /candidates/:id` (documented correctly)
- Route naming: Clarified `/position` (singular) vs `/positions` (plural) discrepancy
- Step ID vs Name: Clarified that update requires step `id` (integer), not `name` (string)

The enriched document is saved at `docs/requirement/requirement-enriched.md` and is ready for development. It includes acceptance criteria, testing requirements, and technical details needed for autonomous implementation.

---

**User**

Also place a link to the image that shows the expected result @docs/requirement/position.jpg 

---

**Cursor**


Adding a link to the expected result image in the enriched requirement document.


```markdown
# User Story: Position Detail View (Kanban Board)

## Story ID
**US-001**: Position Detail View with Kanban Board

## User Story
**As a** recruiter  
**I want to** view and manage candidates for a specific position in a kanban board interface  
**So that** I can easily track candidate progress through interview stages and update their status by dragging cards between columns

---

## Context

The LTI system currently has a positions listing page (`/positions`) that displays all available job positions with filters. Each position card includes a "Ver proceso" (View Process) button that should navigate to a detailed view showing all candidates for that position.

---

## Functional Requirements

### 1. Navigation and Routing

#### 1.1 Route Configuration
- **Route Path**: `/positions/:id` or `/position/:id` (to be determined based on routing strategy)
- **Component**: `PositionDetail.tsx` (new component)
- **Navigation Trigger**: Click on "Ver proceso" button in `Positions.tsx` component

#### 1.2 Back Navigation
- Display a back arrow/button to the left of the position title
- Clicking the back arrow navigates to `/positions` (positions listing page)
- Use React Router's `useNavigate` hook or `Link` component

### 2. Data Loading

#### 2.1 Position Information
- **Endpoint**: `GET /position/:id/interviewflow`
- **Base URL**: `http://localhost:3010` (should use environment variable)
- **Response Structure**:
  ```json
  {
    "interviewFlow": {
      "positionName": "Senior backend engineer",
      "id": 1,
      "description": "Standard development interview process",
      "interviewSteps": [
        {
          "id": 1,
          "interviewFlowId": 1,
          "interviewTypeId": 1,
          "name": "Initial Screening",
          "orderIndex": 1
        },
        {
          "id": 2,
          "interviewFlowId": 1,
          "interviewTypeId": 2,
          "name": "Technical Interview",
          "orderIndex": 2
        }
      ]
    }
  }
  ```
- **Fields Used**:
  - `positionName`: Display as page title
  - `interviewSteps`: Array of steps, ordered by `orderIndex`
  - Each step contains: `id`, `name`, `orderIndex`

#### 2.2 Candidates Data
- **Endpoint**: `GET /position/:id/candidates`
- **Response Structure**:
  ```json
  [
    {
      "fullName": "Jane Smith",
      "currentInterviewStep": "Technical Interview",
      "averageScore": 4,
      "id": 1,
      "applicationId": 1
    },
    {
      "fullName": "Carlos García",
      "currentInterviewStep": "Initial Screening",
      "averageScore": 0,
      "id": 2,
      "applicationId": 2
    }
  ]
  ```
- **Fields Used**:
  - `fullName`: Display on candidate card
  - `currentInterviewStep`: Match step name to determine column placement
  - `averageScore`: Display score on card (format: show as number, handle 0 case)
  - `id`: Candidate ID (for API calls)
  - `applicationId`: Application ID (required for stage update)

#### 2.3 Loading States
- Show loading spinner/skeleton while fetching data
- Handle loading errors gracefully with error messages
- Load both endpoints in parallel using `Promise.all()` or `Promise.allSettled()`

### 3. Kanban Board Layout

#### 3.1 Column Structure
- Create one column per interview step from `interviewSteps` array
- Columns ordered by `orderIndex` (ascending)
- Column header displays step `name`
- Columns should be scrollable horizontally on desktop
- Columns stack vertically on mobile (responsive design)

#### 3.2 Candidate Cards
- Each candidate appears as a card in the column matching their `currentInterviewStep`
- **Card Content**:
  - Candidate full name (`fullName`)
  - Average score (`averageScore`)
    - Display format: "Score: X" or "Score: X.X" if decimal
    - If score is 0, display "Score: 0" or "No score yet"
- Cards should be draggable between columns
- Cards should have visual feedback during drag (opacity change, shadow)

#### 3.3 Empty State
- If a column has no candidates, display empty state message: "No candidates in this stage"
- If position has no candidates, display message: "No candidates for this position"

### 4. Drag and Drop Functionality

#### 4.1 Drag Implementation
- Use HTML5 Drag and Drop API or a library (recommend `react-beautiful-dnd` or `@dnd-kit/core`)
- Enable drag on candidate cards
- Enable drop zones on columns

#### 4.2 Drop Handling
- When a card is dropped in a new column:
  1. Identify the target interview step ID from the column's step data
  2. Call update API endpoint
  3. Update local state optimistically
  4. Handle API errors and revert if necessary

#### 4.3 Update API Call
- **Endpoint**: `PUT /candidates/:id`
- **Note**: The requirement mentions `/candidates/:id/stage`, but actual implementation uses `/candidates/:id`
- **Request Body**:
  ```json
  {
    "applicationId": 1,
    "currentInterviewStep": 3
  }
  ```
- **Path Parameter**: `:id` is the candidate ID (`id` from candidates response)
- **Request Fields**:
  - `applicationId`: Use `applicationId` from candidate data
  - `currentInterviewStep`: Use the `id` (not `name`) of the target interview step
- **Success Response** (`200 OK`):
  ```json
  {
    "message": "Candidate stage updated successfully",
    "data": {
      "id": 1,
      "positionId": 1,
      "candidateId": 1,
      "applicationDate": "2024-06-04T13:34:58.304Z",
      "currentInterviewStep": 3,
      "notes": null,
      "interviews": []
    }
  }
  ```
- **Error Handling**:
  - `400 Bad Request`: Invalid application ID or interview step format
  - `404 Not Found`: Application not found
  - `500 Internal Server Error`: Server error
  - Display error message to user, revert card position

### 5. UI/UX Requirements

#### 5.1 Visual Design
- Use Bootstrap/React Bootstrap components for consistency
- Position title displayed prominently at top
- Back arrow icon (use React Bootstrap Icons: `ArrowLeft` or `ChevronLeft`)
- Kanban columns with clear visual separation
- Cards with shadow and hover effects
- Responsive design: mobile-first approach

#### 5.2 Responsive Behavior
- **Desktop** (>768px): Columns displayed horizontally, scrollable
- **Mobile** (≤768px): Columns stack vertically, full width
- Touch-friendly drag and drop on mobile devices

#### 5.3 Accessibility
- Keyboard navigation support
- ARIA labels for drag and drop operations
- Screen reader announcements for stage changes
- Focus management during drag operations

---

## Technical Implementation Details

### Files to Create

1. **`frontend/src/components/PositionDetail.tsx`**
   - Main component for position detail view
   - TypeScript file (`.tsx`) for type safety
   - Manages state for position data, candidates, and loading/error states
   - Implements drag and drop logic

2. **`frontend/src/services/positionService.ts`** (or `.js` if not using TypeScript)
   - Service functions for position-related API calls
   - Functions:
     - `getInterviewFlowByPosition(positionId: number)`
     - `getCandidatesByPosition(positionId: number)`
     - `updateCandidateStage(candidateId: number, applicationId: number, interviewStepId: number)`

3. **`frontend/src/components/PositionDetail.test.tsx`**
   - Unit tests for PositionDetail component
   - 100% coverage required per testing rules

### Files to Modify

1. **`frontend/src/components/Positions.tsx`**
   - Add navigation to position detail page
   - Update "Ver proceso" button to navigate to `/positions/:id` or `/position/:id`
   - Extract position ID from mock data (or API response when integrated)
   - Use React Router's `Link` or `useNavigate` hook

2. **`frontend/src/App.tsx`** (or routing configuration file)
   - Add route for position detail page
   - Route: `<Route path="/positions/:id" element={<PositionDetail />} />` or similar
   - Ensure route parameter `:id` is accessible

3. **`frontend/package.json`** (if drag-and-drop library needed)
   - Add dependency for drag and drop library
   - Recommended: `react-beautiful-dnd` or `@dnd-kit/core`
   - Run `npm install` after adding

### Data Models and Types

#### TypeScript Interfaces (if using TypeScript)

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
  currentInterviewStep: string;
  averageScore: number;
  id: number;
  applicationId: number;
}

interface UpdateStageRequest {
  applicationId: number;
  currentInterviewStep: number;
}
```

### API Integration Details

#### Base URL Configuration
- **Current**: Hardcoded `http://localhost:3010`
- **Recommendation**: Use environment variable `REACT_APP_API_URL`
- **Fallback**: Default to `http://localhost:3010` if not set

#### Error Handling Strategy
- Network errors: Display user-friendly message
- API errors: Display error message from response
- Validation errors: Display specific field errors
- Use try-catch blocks and error boundaries

#### Loading Strategy
- Show loading state during initial data fetch
- Optimistic updates for drag and drop (update UI immediately)
- Revert on API error
- Show loading indicator during API call

---

## Acceptance Criteria

### AC1: Navigation
- [ ] Clicking "Ver proceso" button in Positions page navigates to position detail page
- [ ] Position detail page displays correct position based on URL parameter
- [ ] Back arrow navigates to positions listing page
- [ ] URL reflects current position ID (`/positions/:id`)

### AC2: Data Display
- [ ] Position title displays correctly from API response
- [ ] All interview steps display as columns, ordered by `orderIndex`
- [ ] All candidates display in correct columns based on `currentInterviewStep`
- [ ] Candidate cards show full name and average score
- [ ] Empty columns show appropriate empty state message
- [ ] Loading states display during data fetch

### AC3: Drag and Drop
- [ ] Candidate cards can be dragged between columns
- [ ] Visual feedback during drag (opacity, shadow)
- [ ] Dropping card in new column updates candidate stage via API
- [ ] Card appears in new column after successful API call
- [ ] Error handling reverts card position on API failure
- [ ] Loading indicator shows during API call

### AC4: Responsive Design
- [ ] Desktop view: Columns display horizontally
- [ ] Mobile view: Columns stack vertically
- [ ] Touch-friendly drag and drop on mobile
- [ ] Layout adapts to different screen sizes

### AC5: Error Handling
- [ ] Network errors display user-friendly message
- [ ] API errors display appropriate error message
- [ ] Invalid position ID shows "Position not found" message
- [ ] Failed drag and drop operations revert UI state

### AC6: Performance
- [ ] Initial page load completes within 2 seconds
- [ ] Drag and drop operations feel responsive (< 100ms feedback)
- [ ] No unnecessary re-renders
- [ ] API calls are debounced/throttled if needed

---

## Testing Requirements

### Unit Tests (100% Coverage Required)

#### Component Tests (`PositionDetail.test.tsx`)

1. **Rendering Tests**
   - [ ] Renders position title correctly
   - [ ] Renders back arrow button
   - [ ] Renders correct number of columns based on interview steps
   - [ ] Renders candidate cards in correct columns
   - [ ] Displays loading state during data fetch
   - [ ] Displays error message on API failure
   - [ ] Displays empty state when no candidates

2. **Interaction Tests**
   - [ ] Clicking back arrow navigates to positions page
   - [ ] Drag and drop updates card position
   - [ ] API called with correct parameters on drop
   - [ ] Error handling reverts position on API failure

3. **Data Mapping Tests**
   - [ ] Maps interview steps to columns correctly
   - [ ] Maps candidates to correct columns by step name
   - [ ] Handles missing or null data gracefully

#### Service Tests (`positionService.test.ts`)

1. **API Call Tests**
   - [ ] `getInterviewFlowByPosition` calls correct endpoint
   - [ ] `getCandidatesByPosition` calls correct endpoint
   - [ ] `updateCandidateStage` calls correct endpoint with correct body
   - [ ] Handles API errors correctly
   - [ ] Parses API responses correctly

### Integration Tests

1. **End-to-End Flow**
   - [ ] Navigate from positions list to detail page
   - [ ] Load and display position data
   - [ ] Drag candidate card to new column
   - [ ] Verify API call made
   - [ ] Verify UI updates correctly

### Test Patterns (Following Testing Rules)

- Use React Testing Library
- Follow AAA pattern (Arrange-Act-Assert)
- Mock API calls using `jest.fn()` or `jest.mock()`
- Use `waitFor` for async operations
- Use `userEvent` for user interactions
- Test error scenarios
- Test loading states

---

## Non-Functional Requirements

### Performance
- **Initial Load Time**: < 2 seconds for position with 50 candidates
- **Drag Response Time**: < 100ms visual feedback
- **API Call Timeout**: 10 seconds
- **Optimistic Updates**: Update UI immediately, sync with server asynchronously

### Security
- **Input Validation**: Validate position ID from URL parameter (must be positive integer)
- **XSS Prevention**: Sanitize candidate names and position titles before display
- **CORS**: Already configured for `http://localhost:3000`
- **Error Messages**: Don't expose sensitive information in error messages

### Accessibility
- **Keyboard Navigation**: Support keyboard navigation for drag and drop
- **Screen Readers**: ARIA labels for all interactive elements
- **Focus Management**: Maintain focus during drag operations
- **Color Contrast**: Meet WCAG AA standards for text contrast

### Browser Compatibility
- **Supported Browsers**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile Support**: iOS Safari, Chrome Mobile
- **Drag and Drop**: Use library that supports touch devices

### Maintainability
- **Code Organization**: Follow existing project structure
- **Type Safety**: Use TypeScript for new components
- **Error Handling**: Centralized error handling pattern
- **Code Comments**: Document complex logic
- **Consistent Styling**: Use Bootstrap/React Bootstrap components

---

## API Endpoint Specifications

### GET /position/:id/interviewflow

**Purpose**: Retrieve interview flow configuration for a position

**Path Parameters**:
- `id` (integer, required): Position ID

**Response** (`200 OK`):
```json
{
  "interviewFlow": {
    "positionName": "Senior backend engineer",
    "id": 1,
    "description": "Standard development interview process",
    "interviewSteps": [
      {
        "id": 1,
        "interviewFlowId": 1,
        "interviewTypeId": 1,
        "name": "Initial Screening",
        "orderIndex": 1
      }
    ]
  }
}
```

**Error Responses**:
- `404 Not Found`: Position not found
- `500 Internal Server Error`: Server error

**Fields Used**:
- `positionName`: Display as page title
- `interviewSteps`: Create columns, ordered by `orderIndex`
- `interviewSteps[].id`: Use for updating candidate stage
- `interviewSteps[].name`: Display as column header
- `interviewSteps[].orderIndex`: Sort columns

---

### GET /position/:id/candidates

**Purpose**: Retrieve all candidates for a position with their current stage and scores

**Path Parameters**:
- `id` (integer, required): Position ID

**Response** (`200 OK`):
```json
[
  {
    "fullName": "Jane Smith",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 4,
    "id": 1,
    "applicationId": 1
  }
]
```

**Error Responses**:
- `404 Not Found`: Position not found
- `500 Internal Server Error`: Server error

**Fields Used**:
- `fullName`: Display on candidate card
- `currentInterviewStep`: Match to column by step name
- `averageScore`: Display score (handle 0 case)
- `id`: Candidate ID for API calls
- `applicationId`: Required for stage update

**Note**: Response is an array, not an object. Handle empty array case.

---

### PUT /candidates/:id

**Purpose**: Update candidate's interview stage for a specific application

**Path Parameters**:
- `id` (integer, required): Candidate ID

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "applicationId": 1,
  "currentInterviewStep": 3
}
```

**Request Fields**:
- `applicationId` (integer, required): Application ID from candidate data
- `currentInterviewStep` (integer, required): Interview step ID (not name) of target column

**Success Response** (`200 OK`):
```json
{
  "message": "Candidate stage updated successfully",
  "data": {
    "id": 1,
    "positionId": 1,
    "candidateId": 1,
    "applicationDate": "2024-06-04T13:34:58.304Z",
    "currentInterviewStep": 3,
    "notes": null,
    "interviews": []
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid application ID or interview step format
- `404 Not Found`: Application not found
- `500 Internal Server Error`: Server error

**Important Notes**:
- `currentInterviewStep` must be the step `id` (integer), not the step `name` (string)
- Match candidate's `currentInterviewStep` (name) to column's step `id` when updating
- Use `applicationId` from candidate data, not candidate ID

---

## Data Flow

### Initial Load
1. User navigates to `/positions/:id`
2. Component extracts `id` from URL parameter
3. Component calls `getInterviewFlowByPosition(id)` and `getCandidatesByPosition(id)` in parallel
4. On success:
   - Store interview steps in state, sorted by `orderIndex`
   - Store candidates in state
   - Map candidates to columns by matching `currentInterviewStep` (name) to step `name`
5. Render kanban board with columns and cards

### Drag and Drop Flow
1. User drags candidate card
2. User drops card in target column
3. Component identifies target step `id` from column data
4. Component calls `updateCandidateStage(candidateId, applicationId, stepId)` optimistically
5. Update local state immediately (move card to new column)
6. On API success: Confirm update (optional: show success message)
7. On API error: Revert card position, show error message

### Error Scenarios
1. **Position Not Found**: Display "Position not found" message, provide link back to positions list
2. **Network Error**: Display "Unable to load position data. Please try again."
3. **Update Failure**: Revert card position, display "Failed to update candidate stage. Please try again."

---

## Dependencies

### Required Libraries
- **React Router DOM**: Already installed (`^6.23.1`)
- **React Bootstrap**: Already installed (`^2.10.2`)
- **Bootstrap**: Already installed (`^5.3.3`)
- **React Bootstrap Icons**: Already installed (`^1.11.4`)

### Recommended Libraries (To Install)
- **Drag and Drop**: 
  - Option 1: `react-beautiful-dnd` (`npm install react-beautiful-dnd @types/react-beautiful-dnd`)
  - Option 2: `@dnd-kit/core` (`npm install @dnd-kit/core @dnd-kit/sortable`)
- **HTTP Client**: 
  - Option 1: `axios` (already used in `candidateService.js`)
  - Option 2: Native `fetch` API (no installation needed)

### Environment Variables
- `REACT_APP_API_URL`: API base URL (default: `http://localhost:3010`)

---

## Design Mockups Reference

**Expected Result Visual Reference**:
![Position Detail Kanban Board](position.jpg)

This image shows the expected kanban board layout with:
- Position title displayed at the top ("Senior Backend Engineer Position")
- Four columns representing interview stages (in Spanish):
  - "Llamada telefónica" (Phone Call)
  - "Entrevista técnica" (Technical Interview)
  - "Entrevista cultural" (Cultural Interview)
  - "Entrevista manager" (Manager Interview)
- Candidate cards showing:
  - Candidate full name
  - Visual score indicators (green circles representing rating)
- Cards distributed across columns based on their current interview stage

**Design Specifications**:
- **Desktop View**: Columns displayed horizontally, scrollable if needed
- **Mobile View**: Columns stack vertically, full width
- **Card Design**: Bootstrap Card component with shadow, hover effects
- **Back Arrow**: Left-aligned, clickable, uses Bootstrap Icons
- **Score Display**: Visual indicators (circles) representing candidate scores/ratings

---

## Open Questions / Clarifications Needed

1. **Route Path**: Should the route be `/positions/:id` or `/position/:id`? (Current API uses `/position/:id` but frontend uses `/positions` plural)
2. **Drag Library**: Which drag-and-drop library should be used? (`react-beautiful-dnd` vs `@dnd-kit/core`)
3. **Score Display**: Should scores be displayed as integers or allow decimals? (API returns number, could be decimal)
4. **Empty State**: Should empty columns be hidden or always visible?
5. **Position ID Source**: How to get position ID in `Positions.tsx`? (Currently using mock data, need to integrate with API)

---

## Implementation Checklist

### Phase 1: Setup and Routing
- [ ] Install drag-and-drop library
- [ ] Create `PositionDetail.tsx` component skeleton
- [ ] Add route to App.tsx or routing config
- [ ] Update `Positions.tsx` to navigate to detail page
- [ ] Create `positionService.ts` with API functions

### Phase 2: Data Loading
- [ ] Implement API calls in service
- [ ] Add loading states to component
- [ ] Add error handling
- [ ] Test API integration

### Phase 3: Kanban Board UI
- [ ] Render position title and back arrow
- [ ] Render columns from interview steps
- [ ] Render candidate cards in columns
- [ ] Style with Bootstrap
- [ ] Test responsive design

### Phase 4: Drag and Drop
- [ ] Implement drag functionality
- [ ] Implement drop functionality
- [ ] Implement API call on drop
- [ ] Add optimistic updates
- [ ] Add error handling and revert

### Phase 5: Testing
- [ ] Write unit tests for component (100% coverage)
- [ ] Write unit tests for service
- [ ] Test error scenarios
- [ ] Test responsive behavior
- [ ] Manual testing on different browsers

### Phase 6: Polish
- [ ] Add accessibility features
- [ ] Improve error messages
- [ ] Add loading indicators
- [ ] Code review and refactoring
- [ ] Documentation updates

---

## Related Documentation

- **Frontend Architecture**: `docs/project-analysis/project-frontend-architecture.md`
- **Backend Architecture**: `docs/project-analysis/project-backend-architecture.md`
- **Data Model**: `docs/project-analysis/project-data-model.md`
- **API Documentation**: `docs/project-analysis/project-api.md`
- **Testing Rules**: `.cursor/rules/testing-rules.mdc`

---

## Notes

- **API Endpoint Discrepancy**: The requirement mentions `PUT /candidates/:id/stage`, but the actual implementation uses `PUT /candidates/:id`. Use the actual endpoint.
- **Route Naming**: API uses `/position` (singular) but frontend may use `/positions` (plural). Ensure consistency.
- **Step ID vs Name**: When updating stage, use step `id` (integer), not step `name` (string). Match candidate's `currentInterviewStep` (name) to step `id` when determining target.
- **Application ID**: The update endpoint requires `applicationId`, which is provided in the candidates response. Use this value, not candidate ID.

---

## Definition of Done

- [ ] All acceptance criteria met
- [ ] Component implemented and tested
- [ ] 100% test coverage achieved
- [ ] Code reviewed and approved
- [ ] Documentation updated
- [ ] No console errors or warnings
- [ ] Responsive design verified on mobile and desktop
- [ ] Accessibility requirements met
- [ ] Performance requirements met
- [ ] Integration tested end-to-end


```


Updating the candidate card section to reflect the visual score indicators (green circles) shown in the image:


```markdown
# User Story: Position Detail View (Kanban Board)

## Story ID
**US-001**: Position Detail View with Kanban Board

## User Story
**As a** recruiter  
**I want to** view and manage candidates for a specific position in a kanban board interface  
**So that** I can easily track candidate progress through interview stages and update their status by dragging cards between columns

---

## Context

The LTI system currently has a positions listing page (`/positions`) that displays all available job positions with filters. Each position card includes a "Ver proceso" (View Process) button that should navigate to a detailed view showing all candidates for that position.

---

## Functional Requirements

### 1. Navigation and Routing

#### 1.1 Route Configuration
- **Route Path**: `/positions/:id` or `/position/:id` (to be determined based on routing strategy)
- **Component**: `PositionDetail.tsx` (new component)
- **Navigation Trigger**: Click on "Ver proceso" button in `Positions.tsx` component

#### 1.2 Back Navigation
- Display a back arrow/button to the left of the position title
- Clicking the back arrow navigates to `/positions` (positions listing page)
- Use React Router's `useNavigate` hook or `Link` component

### 2. Data Loading

#### 2.1 Position Information
- **Endpoint**: `GET /position/:id/interviewflow`
- **Base URL**: `http://localhost:3010` (should use environment variable)
- **Response Structure**:
  ```json
  {
    "interviewFlow": {
      "positionName": "Senior backend engineer",
      "id": 1,
      "description": "Standard development interview process",
      "interviewSteps": [
        {
          "id": 1,
          "interviewFlowId": 1,
          "interviewTypeId": 1,
          "name": "Initial Screening",
          "orderIndex": 1
        },
        {
          "id": 2,
          "interviewFlowId": 1,
          "interviewTypeId": 2,
          "name": "Technical Interview",
          "orderIndex": 2
        }
      ]
    }
  }
  ```
- **Fields Used**:
  - `positionName`: Display as page title
  - `interviewSteps`: Array of steps, ordered by `orderIndex`
  - Each step contains: `id`, `name`, `orderIndex`

#### 2.2 Candidates Data
- **Endpoint**: `GET /position/:id/candidates`
- **Response Structure**:
  ```json
  [
    {
      "fullName": "Jane Smith",
      "currentInterviewStep": "Technical Interview",
      "averageScore": 4,
      "id": 1,
      "applicationId": 1
    },
    {
      "fullName": "Carlos García",
      "currentInterviewStep": "Initial Screening",
      "averageScore": 0,
      "id": 2,
      "applicationId": 2
    }
  ]
  ```
- **Fields Used**:
  - `fullName`: Display on candidate card
  - `currentInterviewStep`: Match step name to determine column placement
  - `averageScore`: Display score on card (format: show as number, handle 0 case)
  - `id`: Candidate ID (for API calls)
  - `applicationId`: Application ID (required for stage update)

#### 2.3 Loading States
- Show loading spinner/skeleton while fetching data
- Handle loading errors gracefully with error messages
- Load both endpoints in parallel using `Promise.all()` or `Promise.allSettled()`

### 3. Kanban Board Layout

#### 3.1 Column Structure
- Create one column per interview step from `interviewSteps` array
- Columns ordered by `orderIndex` (ascending)
- Column header displays step `name`
- Columns should be scrollable horizontally on desktop
- Columns stack vertically on mobile (responsive design)

#### 3.2 Candidate Cards
- Each candidate appears as a card in the column matching their `currentInterviewStep`
- **Card Content**:
  - Candidate full name (`fullName`)
  - Average score (`averageScore`)
    - **Visual Display**: Show score as visual indicators (e.g., green circles) representing the rating
      - Number of circles corresponds to score value (e.g., 3 circles = score of 3)
      - See design mockup image for reference: `docs/requirement/position.jpg`
    - **Alternative/Numeric Display**: Can also show as "Score: X" or "Score: X.X" if decimal
    - If score is 0, display "No score yet" or no circles
- Cards should be draggable between columns
- Cards should have visual feedback during drag (opacity change, shadow)

#### 3.3 Empty State
- If a column has no candidates, display empty state message: "No candidates in this stage"
- If position has no candidates, display message: "No candidates for this position"

### 4. Drag and Drop Functionality

#### 4.1 Drag Implementation
- Use HTML5 Drag and Drop API or a library (recommend `react-beautiful-dnd` or `@dnd-kit/core`)
- Enable drag on candidate cards
- Enable drop zones on columns

#### 4.2 Drop Handling
- When a card is dropped in a new column:
  1. Identify the target interview step ID from the column's step data
  2. Call update API endpoint
  3. Update local state optimistically
  4. Handle API errors and revert if necessary

#### 4.3 Update API Call
- **Endpoint**: `PUT /candidates/:id`
- **Note**: The requirement mentions `/candidates/:id/stage`, but actual implementation uses `/candidates/:id`
- **Request Body**:
  ```json
  {
    "applicationId": 1,
    "currentInterviewStep": 3
  }
  ```
- **Path Parameter**: `:id` is the candidate ID (`id` from candidates response)
- **Request Fields**:
  - `applicationId`: Use `applicationId` from candidate data
  - `currentInterviewStep`: Use the `id` (not `name`) of the target interview step
- **Success Response** (`200 OK`):
  ```json
  {
    "message": "Candidate stage updated successfully",
    "data": {
      "id": 1,
      "positionId": 1,
      "candidateId": 1,
      "applicationDate": "2024-06-04T13:34:58.304Z",
      "currentInterviewStep": 3,
      "notes": null,
      "interviews": []
    }
  }
  ```
- **Error Handling**:
  - `400 Bad Request`: Invalid application ID or interview step format
  - `404 Not Found`: Application not found
  - `500 Internal Server Error`: Server error
  - Display error message to user, revert card position

### 5. UI/UX Requirements

#### 5.1 Visual Design
- Use Bootstrap/React Bootstrap components for consistency
- Position title displayed prominently at top
- Back arrow icon (use React Bootstrap Icons: `ArrowLeft` or `ChevronLeft`)
- Kanban columns with clear visual separation
- Cards with shadow and hover effects
- Responsive design: mobile-first approach

#### 5.2 Responsive Behavior
- **Desktop** (>768px): Columns displayed horizontally, scrollable
- **Mobile** (≤768px): Columns stack vertically, full width
- Touch-friendly drag and drop on mobile devices

#### 5.3 Accessibility
- Keyboard navigation support
- ARIA labels for drag and drop operations
- Screen reader announcements for stage changes
- Focus management during drag operations

---

## Technical Implementation Details

### Files to Create

1. **`frontend/src/components/PositionDetail.tsx`**
   - Main component for position detail view
   - TypeScript file (`.tsx`) for type safety
   - Manages state for position data, candidates, and loading/error states
   - Implements drag and drop logic

2. **`frontend/src/services/positionService.ts`** (or `.js` if not using TypeScript)
   - Service functions for position-related API calls
   - Functions:
     - `getInterviewFlowByPosition(positionId: number)`
     - `getCandidatesByPosition(positionId: number)`
     - `updateCandidateStage(candidateId: number, applicationId: number, interviewStepId: number)`

3. **`frontend/src/components/PositionDetail.test.tsx`**
   - Unit tests for PositionDetail component
   - 100% coverage required per testing rules

### Files to Modify

1. **`frontend/src/components/Positions.tsx`**
   - Add navigation to position detail page
   - Update "Ver proceso" button to navigate to `/positions/:id` or `/position/:id`
   - Extract position ID from mock data (or API response when integrated)
   - Use React Router's `Link` or `useNavigate` hook

2. **`frontend/src/App.tsx`** (or routing configuration file)
   - Add route for position detail page
   - Route: `<Route path="/positions/:id" element={<PositionDetail />} />` or similar
   - Ensure route parameter `:id` is accessible

3. **`frontend/package.json`** (if drag-and-drop library needed)
   - Add dependency for drag and drop library
   - Recommended: `react-beautiful-dnd` or `@dnd-kit/core`
   - Run `npm install` after adding

### Data Models and Types

#### TypeScript Interfaces (if using TypeScript)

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
  currentInterviewStep: string;
  averageScore: number;
  id: number;
  applicationId: number;
}

interface UpdateStageRequest {
  applicationId: number;
  currentInterviewStep: number;
}
```

### API Integration Details

#### Base URL Configuration
- **Current**: Hardcoded `http://localhost:3010`
- **Recommendation**: Use environment variable `REACT_APP_API_URL`
- **Fallback**: Default to `http://localhost:3010` if not set

#### Error Handling Strategy
- Network errors: Display user-friendly message
- API errors: Display error message from response
- Validation errors: Display specific field errors
- Use try-catch blocks and error boundaries

#### Loading Strategy
- Show loading state during initial data fetch
- Optimistic updates for drag and drop (update UI immediately)
- Revert on API error
- Show loading indicator during API call

---

## Acceptance Criteria

### AC1: Navigation
- [ ] Clicking "Ver proceso" button in Positions page navigates to position detail page
- [ ] Position detail page displays correct position based on URL parameter
- [ ] Back arrow navigates to positions listing page
- [ ] URL reflects current position ID (`/positions/:id`)

### AC2: Data Display
- [ ] Position title displays correctly from API response
- [ ] All interview steps display as columns, ordered by `orderIndex`
- [ ] All candidates display in correct columns based on `currentInterviewStep`
- [ ] Candidate cards show full name and average score
- [ ] Empty columns show appropriate empty state message
- [ ] Loading states display during data fetch

### AC3: Drag and Drop
- [ ] Candidate cards can be dragged between columns
- [ ] Visual feedback during drag (opacity, shadow)
- [ ] Dropping card in new column updates candidate stage via API
- [ ] Card appears in new column after successful API call
- [ ] Error handling reverts card position on API failure
- [ ] Loading indicator shows during API call

### AC4: Responsive Design
- [ ] Desktop view: Columns display horizontally
- [ ] Mobile view: Columns stack vertically
- [ ] Touch-friendly drag and drop on mobile
- [ ] Layout adapts to different screen sizes

### AC5: Error Handling
- [ ] Network errors display user-friendly message
- [ ] API errors display appropriate error message
- [ ] Invalid position ID shows "Position not found" message
- [ ] Failed drag and drop operations revert UI state

### AC6: Performance
- [ ] Initial page load completes within 2 seconds
- [ ] Drag and drop operations feel responsive (< 100ms feedback)
- [ ] No unnecessary re-renders
- [ ] API calls are debounced/throttled if needed

---

## Testing Requirements

### Unit Tests (100% Coverage Required)

#### Component Tests (`PositionDetail.test.tsx`)

1. **Rendering Tests**
   - [ ] Renders position title correctly
   - [ ] Renders back arrow button
   - [ ] Renders correct number of columns based on interview steps
   - [ ] Renders candidate cards in correct columns
   - [ ] Displays loading state during data fetch
   - [ ] Displays error message on API failure
   - [ ] Displays empty state when no candidates

2. **Interaction Tests**
   - [ ] Clicking back arrow navigates to positions page
   - [ ] Drag and drop updates card position
   - [ ] API called with correct parameters on drop
   - [ ] Error handling reverts position on API failure

3. **Data Mapping Tests**
   - [ ] Maps interview steps to columns correctly
   - [ ] Maps candidates to correct columns by step name
   - [ ] Handles missing or null data gracefully

#### Service Tests (`positionService.test.ts`)

1. **API Call Tests**
   - [ ] `getInterviewFlowByPosition` calls correct endpoint
   - [ ] `getCandidatesByPosition` calls correct endpoint
   - [ ] `updateCandidateStage` calls correct endpoint with correct body
   - [ ] Handles API errors correctly
   - [ ] Parses API responses correctly

### Integration Tests

1. **End-to-End Flow**
   - [ ] Navigate from positions list to detail page
   - [ ] Load and display position data
   - [ ] Drag candidate card to new column
   - [ ] Verify API call made
   - [ ] Verify UI updates correctly

### Test Patterns (Following Testing Rules)

- Use React Testing Library
- Follow AAA pattern (Arrange-Act-Assert)
- Mock API calls using `jest.fn()` or `jest.mock()`
- Use `waitFor` for async operations
- Use `userEvent` for user interactions
- Test error scenarios
- Test loading states

---

## Non-Functional Requirements

### Performance
- **Initial Load Time**: < 2 seconds for position with 50 candidates
- **Drag Response Time**: < 100ms visual feedback
- **API Call Timeout**: 10 seconds
- **Optimistic Updates**: Update UI immediately, sync with server asynchronously

### Security
- **Input Validation**: Validate position ID from URL parameter (must be positive integer)
- **XSS Prevention**: Sanitize candidate names and position titles before display
- **CORS**: Already configured for `http://localhost:3000`
- **Error Messages**: Don't expose sensitive information in error messages

### Accessibility
- **Keyboard Navigation**: Support keyboard navigation for drag and drop
- **Screen Readers**: ARIA labels for all interactive elements
- **Focus Management**: Maintain focus during drag operations
- **Color Contrast**: Meet WCAG AA standards for text contrast

### Browser Compatibility
- **Supported Browsers**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile Support**: iOS Safari, Chrome Mobile
- **Drag and Drop**: Use library that supports touch devices

### Maintainability
- **Code Organization**: Follow existing project structure
- **Type Safety**: Use TypeScript for new components
- **Error Handling**: Centralized error handling pattern
- **Code Comments**: Document complex logic
- **Consistent Styling**: Use Bootstrap/React Bootstrap components

---

## API Endpoint Specifications

### GET /position/:id/interviewflow

**Purpose**: Retrieve interview flow configuration for a position

**Path Parameters**:
- `id` (integer, required): Position ID

**Response** (`200 OK`):
```json
{
  "interviewFlow": {
    "positionName": "Senior backend engineer",
    "id": 1,
    "description": "Standard development interview process",
    "interviewSteps": [
      {
        "id": 1,
        "interviewFlowId": 1,
        "interviewTypeId": 1,
        "name": "Initial Screening",
        "orderIndex": 1
      }
    ]
  }
}
```

**Error Responses**:
- `404 Not Found`: Position not found
- `500 Internal Server Error`: Server error

**Fields Used**:
- `positionName`: Display as page title
- `interviewSteps`: Create columns, ordered by `orderIndex`
- `interviewSteps[].id`: Use for updating candidate stage
- `interviewSteps[].name`: Display as column header
- `interviewSteps[].orderIndex`: Sort columns

---

### GET /position/:id/candidates

**Purpose**: Retrieve all candidates for a position with their current stage and scores

**Path Parameters**:
- `id` (integer, required): Position ID

**Response** (`200 OK`):
```json
[
  {
    "fullName": "Jane Smith",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 4,
    "id": 1,
    "applicationId": 1
  }
]
```

**Error Responses**:
- `404 Not Found`: Position not found
- `500 Internal Server Error`: Server error

**Fields Used**:
- `fullName`: Display on candidate card
- `currentInterviewStep`: Match to column by step name
- `averageScore`: Display score (handle 0 case)
- `id`: Candidate ID for API calls
- `applicationId`: Required for stage update

**Note**: Response is an array, not an object. Handle empty array case.

---

### PUT /candidates/:id

**Purpose**: Update candidate's interview stage for a specific application

**Path Parameters**:
- `id` (integer, required): Candidate ID

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "applicationId": 1,
  "currentInterviewStep": 3
}
```

**Request Fields**:
- `applicationId` (integer, required): Application ID from candidate data
- `currentInterviewStep` (integer, required): Interview step ID (not name) of target column

**Success Response** (`200 OK`):
```json
{
  "message": "Candidate stage updated successfully",
  "data": {
    "id": 1,
    "positionId": 1,
    "candidateId": 1,
    "applicationDate": "2024-06-04T13:34:58.304Z",
    "currentInterviewStep": 3,
    "notes": null,
    "interviews": []
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid application ID or interview step format
- `404 Not Found`: Application not found
- `500 Internal Server Error`: Server error

**Important Notes**:
- `currentInterviewStep` must be the step `id` (integer), not the step `name` (string)
- Match candidate's `currentInterviewStep` (name) to column's step `id` when updating
- Use `applicationId` from candidate data, not candidate ID

---

## Data Flow

### Initial Load
1. User navigates to `/positions/:id`
2. Component extracts `id` from URL parameter
3. Component calls `getInterviewFlowByPosition(id)` and `getCandidatesByPosition(id)` in parallel
4. On success:
   - Store interview steps in state, sorted by `orderIndex`
   - Store candidates in state
   - Map candidates to columns by matching `currentInterviewStep` (name) to step `name`
5. Render kanban board with columns and cards

### Drag and Drop Flow
1. User drags candidate card
2. User drops card in target column
3. Component identifies target step `id` from column data
4. Component calls `updateCandidateStage(candidateId, applicationId, stepId)` optimistically
5. Update local state immediately (move card to new column)
6. On API success: Confirm update (optional: show success message)
7. On API error: Revert card position, show error message

### Error Scenarios
1. **Position Not Found**: Display "Position not found" message, provide link back to positions list
2. **Network Error**: Display "Unable to load position data. Please try again."
3. **Update Failure**: Revert card position, display "Failed to update candidate stage. Please try again."

---

## Dependencies

### Required Libraries
- **React Router DOM**: Already installed (`^6.23.1`)
- **React Bootstrap**: Already installed (`^2.10.2`)
- **Bootstrap**: Already installed (`^5.3.3`)
- **React Bootstrap Icons**: Already installed (`^1.11.4`)

### Recommended Libraries (To Install)
- **Drag and Drop**: 
  - Option 1: `react-beautiful-dnd` (`npm install react-beautiful-dnd @types/react-beautiful-dnd`)
  - Option 2: `@dnd-kit/core` (`npm install @dnd-kit/core @dnd-kit/sortable`)
- **HTTP Client**: 
  - Option 1: `axios` (already used in `candidateService.js`)
  - Option 2: Native `fetch` API (no installation needed)

### Environment Variables
- `REACT_APP_API_URL`: API base URL (default: `http://localhost:3010`)

---

## Design Mockups Reference

**Expected Result Visual Reference**:
![Position Detail Kanban Board](position.jpg)

This image shows the expected kanban board layout with:
- Position title displayed at the top ("Senior Backend Engineer Position")
- Four columns representing interview stages (in Spanish):
  - "Llamada telefónica" (Phone Call)
  - "Entrevista técnica" (Technical Interview)
  - "Entrevista cultural" (Cultural Interview)
  - "Entrevista manager" (Manager Interview)
- Candidate cards showing:
  - Candidate full name
  - Visual score indicators (green circles representing rating)
- Cards distributed across columns based on their current interview stage

**Design Specifications**:
- **Desktop View**: Columns displayed horizontally, scrollable if needed
- **Mobile View**: Columns stack vertically, full width
- **Card Design**: Bootstrap Card component with shadow, hover effects
- **Back Arrow**: Left-aligned, clickable, uses Bootstrap Icons
- **Score Display**: Visual indicators (circles) representing candidate scores/ratings

---

## Open Questions / Clarifications Needed

1. **Route Path**: Should the route be `/positions/:id` or `/position/:id`? (Current API uses `/position/:id` but frontend uses `/positions` plural)
2. **Drag Library**: Which drag-and-drop library should be used? (`react-beautiful-dnd` vs `@dnd-kit/core`)
3. **Score Display**: Should scores be displayed as integers or allow decimals? (API returns number, could be decimal)
4. **Empty State**: Should empty columns be hidden or always visible?
5. **Position ID Source**: How to get position ID in `Positions.tsx`? (Currently using mock data, need to integrate with API)

---

## Implementation Checklist

### Phase 1: Setup and Routing
- [ ] Install drag-and-drop library
- [ ] Create `PositionDetail.tsx` component skeleton
- [ ] Add route to App.tsx or routing config
- [ ] Update `Positions.tsx` to navigate to detail page
- [ ] Create `positionService.ts` with API functions

### Phase 2: Data Loading
- [ ] Implement API calls in service
- [ ] Add loading states to component
- [ ] Add error handling
- [ ] Test API integration

### Phase 3: Kanban Board UI
- [ ] Render position title and back arrow
- [ ] Render columns from interview steps
- [ ] Render candidate cards in columns
- [ ] Style with Bootstrap
- [ ] Test responsive design

### Phase 4: Drag and Drop
- [ ] Implement drag functionality
- [ ] Implement drop functionality
- [ ] Implement API call on drop
- [ ] Add optimistic updates
- [ ] Add error handling and revert

### Phase 5: Testing
- [ ] Write unit tests for component (100% coverage)
- [ ] Write unit tests for service
- [ ] Test error scenarios
- [ ] Test responsive behavior
- [ ] Manual testing on different browsers

### Phase 6: Polish
- [ ] Add accessibility features
- [ ] Improve error messages
- [ ] Add loading indicators
- [ ] Code review and refactoring
- [ ] Documentation updates

---

## Related Documentation

- **Frontend Architecture**: `docs/project-analysis/project-frontend-architecture.md`
- **Backend Architecture**: `docs/project-analysis/project-backend-architecture.md`
- **Data Model**: `docs/project-analysis/project-data-model.md`
- **API Documentation**: `docs/project-analysis/project-api.md`
- **Testing Rules**: `.cursor/rules/testing-rules.mdc`

---

## Notes

- **API Endpoint Discrepancy**: The requirement mentions `PUT /candidates/:id/stage`, but the actual implementation uses `PUT /candidates/:id`. Use the actual endpoint.
- **Route Naming**: API uses `/position` (singular) but frontend may use `/positions` (plural). Ensure consistency.
- **Step ID vs Name**: When updating stage, use step `id` (integer), not step `name` (string). Match candidate's `currentInterviewStep` (name) to step `id` when determining target.
- **Application ID**: The update endpoint requires `applicationId`, which is provided in the candidates response. Use this value, not candidate ID.

---

## Definition of Done

- [ ] All acceptance criteria met
- [ ] Component implemented and tested
- [ ] 100% test coverage achieved
- [ ] Code reviewed and approved
- [ ] Documentation updated
- [ ] No console errors or warnings
- [ ] Responsive design verified on mobile and desktop
- [ ] Accessibility requirements met
- [ ] Performance requirements met
- [ ] Integration tested end-to-end


```


Adding an early reference to the image in the Context section:


```markdown
# User Story: Position Detail View (Kanban Board)

## Story ID
**US-001**: Position Detail View with Kanban Board

## User Story
**As a** recruiter  
**I want to** view and manage candidates for a specific position in a kanban board interface  
**So that** I can easily track candidate progress through interview stages and update their status by dragging cards between columns

---

## Context

The LTI system currently has a positions listing page (`/positions`) that displays all available job positions with filters. Each position card includes a "Ver proceso" (View Process) button that should navigate to a detailed view showing all candidates for that position.

**Visual Reference**: See [`docs/requirement/position.jpg`](position.jpg) for the expected kanban board design showing candidates organized by interview stages.

---

## Functional Requirements

### 1. Navigation and Routing

#### 1.1 Route Configuration
- **Route Path**: `/positions/:id` or `/position/:id` (to be determined based on routing strategy)
- **Component**: `PositionDetail.tsx` (new component)
- **Navigation Trigger**: Click on "Ver proceso" button in `Positions.tsx` component

#### 1.2 Back Navigation
- Display a back arrow/button to the left of the position title
- Clicking the back arrow navigates to `/positions` (positions listing page)
- Use React Router's `useNavigate` hook or `Link` component

### 2. Data Loading

#### 2.1 Position Information
- **Endpoint**: `GET /position/:id/interviewflow`
- **Base URL**: `http://localhost:3010` (should use environment variable)
- **Response Structure**:
  ```json
  {
    "interviewFlow": {
      "positionName": "Senior backend engineer",
      "id": 1,
      "description": "Standard development interview process",
      "interviewSteps": [
        {
          "id": 1,
          "interviewFlowId": 1,
          "interviewTypeId": 1,
          "name": "Initial Screening",
          "orderIndex": 1
        },
        {
          "id": 2,
          "interviewFlowId": 1,
          "interviewTypeId": 2,
          "name": "Technical Interview",
          "orderIndex": 2
        }
      ]
    }
  }
  ```
- **Fields Used**:
  - `positionName`: Display as page title
  - `interviewSteps`: Array of steps, ordered by `orderIndex`
  - Each step contains: `id`, `name`, `orderIndex`

#### 2.2 Candidates Data
- **Endpoint**: `GET /position/:id/candidates`
- **Response Structure**:
  ```json
  [
    {
      "fullName": "Jane Smith",
      "currentInterviewStep": "Technical Interview",
      "averageScore": 4,
      "id": 1,
      "applicationId": 1
    },
    {
      "fullName": "Carlos García",
      "currentInterviewStep": "Initial Screening",
      "averageScore": 0,
      "id": 2,
      "applicationId": 2
    }
  ]
  ```
- **Fields Used**:
  - `fullName`: Display on candidate card
  - `currentInterviewStep`: Match step name to determine column placement
  - `averageScore`: Display score on card (format: show as number, handle 0 case)
  - `id`: Candidate ID (for API calls)
  - `applicationId`: Application ID (required for stage update)

#### 2.3 Loading States
- Show loading spinner/skeleton while fetching data
- Handle loading errors gracefully with error messages
- Load both endpoints in parallel using `Promise.all()` or `Promise.allSettled()`

### 3. Kanban Board Layout

#### 3.1 Column Structure
- Create one column per interview step from `interviewSteps` array
- Columns ordered by `orderIndex` (ascending)
- Column header displays step `name`
- Columns should be scrollable horizontally on desktop
- Columns stack vertically on mobile (responsive design)

#### 3.2 Candidate Cards
- Each candidate appears as a card in the column matching their `currentInterviewStep`
- **Card Content**:
  - Candidate full name (`fullName`)
  - Average score (`averageScore`)
    - **Visual Display**: Show score as visual indicators (e.g., green circles) representing the rating
      - Number of circles corresponds to score value (e.g., 3 circles = score of 3)
      - See design mockup image for reference: `docs/requirement/position.jpg`
    - **Alternative/Numeric Display**: Can also show as "Score: X" or "Score: X.X" if decimal
    - If score is 0, display "No score yet" or no circles
- Cards should be draggable between columns
- Cards should have visual feedback during drag (opacity change, shadow)

#### 3.3 Empty State
- If a column has no candidates, display empty state message: "No candidates in this stage"
- If position has no candidates, display message: "No candidates for this position"

### 4. Drag and Drop Functionality

#### 4.1 Drag Implementation
- Use HTML5 Drag and Drop API or a library (recommend `react-beautiful-dnd` or `@dnd-kit/core`)
- Enable drag on candidate cards
- Enable drop zones on columns

#### 4.2 Drop Handling
- When a card is dropped in a new column:
  1. Identify the target interview step ID from the column's step data
  2. Call update API endpoint
  3. Update local state optimistically
  4. Handle API errors and revert if necessary

#### 4.3 Update API Call
- **Endpoint**: `PUT /candidates/:id`
- **Note**: The requirement mentions `/candidates/:id/stage`, but actual implementation uses `/candidates/:id`
- **Request Body**:
  ```json
  {
    "applicationId": 1,
    "currentInterviewStep": 3
  }
  ```
- **Path Parameter**: `:id` is the candidate ID (`id` from candidates response)
- **Request Fields**:
  - `applicationId`: Use `applicationId` from candidate data
  - `currentInterviewStep`: Use the `id` (not `name`) of the target interview step
- **Success Response** (`200 OK`):
  ```json
  {
    "message": "Candidate stage updated successfully",
    "data": {
      "id": 1,
      "positionId": 1,
      "candidateId": 1,
      "applicationDate": "2024-06-04T13:34:58.304Z",
      "currentInterviewStep": 3,
      "notes": null,
      "interviews": []
    }
  }
  ```
- **Error Handling**:
  - `400 Bad Request`: Invalid application ID or interview step format
  - `404 Not Found`: Application not found
  - `500 Internal Server Error`: Server error
  - Display error message to user, revert card position

### 5. UI/UX Requirements

#### 5.1 Visual Design
- Use Bootstrap/React Bootstrap components for consistency
- Position title displayed prominently at top
- Back arrow icon (use React Bootstrap Icons: `ArrowLeft` or `ChevronLeft`)
- Kanban columns with clear visual separation
- Cards with shadow and hover effects
- Responsive design: mobile-first approach

#### 5.2 Responsive Behavior
- **Desktop** (>768px): Columns displayed horizontally, scrollable
- **Mobile** (≤768px): Columns stack vertically, full width
- Touch-friendly drag and drop on mobile devices

#### 5.3 Accessibility
- Keyboard navigation support
- ARIA labels for drag and drop operations
- Screen reader announcements for stage changes
- Focus management during drag operations

---

## Technical Implementation Details

### Files to Create

1. **`frontend/src/components/PositionDetail.tsx`**
   - Main component for position detail view
   - TypeScript file (`.tsx`) for type safety
   - Manages state for position data, candidates, and loading/error states
   - Implements drag and drop logic

2. **`frontend/src/services/positionService.ts`** (or `.js` if not using TypeScript)
   - Service functions for position-related API calls
   - Functions:
     - `getInterviewFlowByPosition(positionId: number)`
     - `getCandidatesByPosition(positionId: number)`
     - `updateCandidateStage(candidateId: number, applicationId: number, interviewStepId: number)`

3. **`frontend/src/components/PositionDetail.test.tsx`**
   - Unit tests for PositionDetail component
   - 100% coverage required per testing rules

### Files to Modify

1. **`frontend/src/components/Positions.tsx`**
   - Add navigation to position detail page
   - Update "Ver proceso" button to navigate to `/positions/:id` or `/position/:id`
   - Extract position ID from mock data (or API response when integrated)
   - Use React Router's `Link` or `useNavigate` hook

2. **`frontend/src/App.tsx`** (or routing configuration file)
   - Add route for position detail page
   - Route: `<Route path="/positions/:id" element={<PositionDetail />} />` or similar
   - Ensure route parameter `:id` is accessible

3. **`frontend/package.json`** (if drag-and-drop library needed)
   - Add dependency for drag and drop library
   - Recommended: `react-beautiful-dnd` or `@dnd-kit/core`
   - Run `npm install` after adding

### Data Models and Types

#### TypeScript Interfaces (if using TypeScript)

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
  currentInterviewStep: string;
  averageScore: number;
  id: number;
  applicationId: number;
}

interface UpdateStageRequest {
  applicationId: number;
  currentInterviewStep: number;
}
```

### API Integration Details

#### Base URL Configuration
- **Current**: Hardcoded `http://localhost:3010`
- **Recommendation**: Use environment variable `REACT_APP_API_URL`
- **Fallback**: Default to `http://localhost:3010` if not set

#### Error Handling Strategy
- Network errors: Display user-friendly message
- API errors: Display error message from response
- Validation errors: Display specific field errors
- Use try-catch blocks and error boundaries

#### Loading Strategy
- Show loading state during initial data fetch
- Optimistic updates for drag and drop (update UI immediately)
- Revert on API error
- Show loading indicator during API call

---

## Acceptance Criteria

### AC1: Navigation
- [ ] Clicking "Ver proceso" button in Positions page navigates to position detail page
- [ ] Position detail page displays correct position based on URL parameter
- [ ] Back arrow navigates to positions listing page
- [ ] URL reflects current position ID (`/positions/:id`)

### AC2: Data Display
- [ ] Position title displays correctly from API response
- [ ] All interview steps display as columns, ordered by `orderIndex`
- [ ] All candidates display in correct columns based on `currentInterviewStep`
- [ ] Candidate cards show full name and average score
- [ ] Empty columns show appropriate empty state message
- [ ] Loading states display during data fetch

### AC3: Drag and Drop
- [ ] Candidate cards can be dragged between columns
- [ ] Visual feedback during drag (opacity, shadow)
- [ ] Dropping card in new column updates candidate stage via API
- [ ] Card appears in new column after successful API call
- [ ] Error handling reverts card position on API failure
- [ ] Loading indicator shows during API call

### AC4: Responsive Design
- [ ] Desktop view: Columns display horizontally
- [ ] Mobile view: Columns stack vertically
- [ ] Touch-friendly drag and drop on mobile
- [ ] Layout adapts to different screen sizes

### AC5: Error Handling
- [ ] Network errors display user-friendly message
- [ ] API errors display appropriate error message
- [ ] Invalid position ID shows "Position not found" message
- [ ] Failed drag and drop operations revert UI state

### AC6: Performance
- [ ] Initial page load completes within 2 seconds
- [ ] Drag and drop operations feel responsive (< 100ms feedback)
- [ ] No unnecessary re-renders
- [ ] API calls are debounced/throttled if needed

---

## Testing Requirements

### Unit Tests (100% Coverage Required)

#### Component Tests (`PositionDetail.test.tsx`)

1. **Rendering Tests**
   - [ ] Renders position title correctly
   - [ ] Renders back arrow button
   - [ ] Renders correct number of columns based on interview steps
   - [ ] Renders candidate cards in correct columns
   - [ ] Displays loading state during data fetch
   - [ ] Displays error message on API failure
   - [ ] Displays empty state when no candidates

2. **Interaction Tests**
   - [ ] Clicking back arrow navigates to positions page
   - [ ] Drag and drop updates card position
   - [ ] API called with correct parameters on drop
   - [ ] Error handling reverts position on API failure

3. **Data Mapping Tests**
   - [ ] Maps interview steps to columns correctly
   - [ ] Maps candidates to correct columns by step name
   - [ ] Handles missing or null data gracefully

#### Service Tests (`positionService.test.ts`)

1. **API Call Tests**
   - [ ] `getInterviewFlowByPosition` calls correct endpoint
   - [ ] `getCandidatesByPosition` calls correct endpoint
   - [ ] `updateCandidateStage` calls correct endpoint with correct body
   - [ ] Handles API errors correctly
   - [ ] Parses API responses correctly

### Integration Tests

1. **End-to-End Flow**
   - [ ] Navigate from positions list to detail page
   - [ ] Load and display position data
   - [ ] Drag candidate card to new column
   - [ ] Verify API call made
   - [ ] Verify UI updates correctly

### Test Patterns (Following Testing Rules)

- Use React Testing Library
- Follow AAA pattern (Arrange-Act-Assert)
- Mock API calls using `jest.fn()` or `jest.mock()`
- Use `waitFor` for async operations
- Use `userEvent` for user interactions
- Test error scenarios
- Test loading states

---

## Non-Functional Requirements

### Performance
- **Initial Load Time**: < 2 seconds for position with 50 candidates
- **Drag Response Time**: < 100ms visual feedback
- **API Call Timeout**: 10 seconds
- **Optimistic Updates**: Update UI immediately, sync with server asynchronously

### Security
- **Input Validation**: Validate position ID from URL parameter (must be positive integer)
- **XSS Prevention**: Sanitize candidate names and position titles before display
- **CORS**: Already configured for `http://localhost:3000`
- **Error Messages**: Don't expose sensitive information in error messages

### Accessibility
- **Keyboard Navigation**: Support keyboard navigation for drag and drop
- **Screen Readers**: ARIA labels for all interactive elements
- **Focus Management**: Maintain focus during drag operations
- **Color Contrast**: Meet WCAG AA standards for text contrast

### Browser Compatibility
- **Supported Browsers**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile Support**: iOS Safari, Chrome Mobile
- **Drag and Drop**: Use library that supports touch devices

### Maintainability
- **Code Organization**: Follow existing project structure
- **Type Safety**: Use TypeScript for new components
- **Error Handling**: Centralized error handling pattern
- **Code Comments**: Document complex logic
- **Consistent Styling**: Use Bootstrap/React Bootstrap components

---

## API Endpoint Specifications

### GET /position/:id/interviewflow

**Purpose**: Retrieve interview flow configuration for a position

**Path Parameters**:
- `id` (integer, required): Position ID

**Response** (`200 OK`):
```json
{
  "interviewFlow": {
    "positionName": "Senior backend engineer",
    "id": 1,
    "description": "Standard development interview process",
    "interviewSteps": [
      {
        "id": 1,
        "interviewFlowId": 1,
        "interviewTypeId": 1,
        "name": "Initial Screening",
        "orderIndex": 1
      }
    ]
  }
}
```

**Error Responses**:
- `404 Not Found`: Position not found
- `500 Internal Server Error`: Server error

**Fields Used**:
- `positionName`: Display as page title
- `interviewSteps`: Create columns, ordered by `orderIndex`
- `interviewSteps[].id`: Use for updating candidate stage
- `interviewSteps[].name`: Display as column header
- `interviewSteps[].orderIndex`: Sort columns

---

### GET /position/:id/candidates

**Purpose**: Retrieve all candidates for a position with their current stage and scores

**Path Parameters**:
- `id` (integer, required): Position ID

**Response** (`200 OK`):
```json
[
  {
    "fullName": "Jane Smith",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 4,
    "id": 1,
    "applicationId": 1
  }
]
```

**Error Responses**:
- `404 Not Found`: Position not found
- `500 Internal Server Error`: Server error

**Fields Used**:
- `fullName`: Display on candidate card
- `currentInterviewStep`: Match to column by step name
- `averageScore`: Display score (handle 0 case)
- `id`: Candidate ID for API calls
- `applicationId`: Required for stage update

**Note**: Response is an array, not an object. Handle empty array case.

---

### PUT /candidates/:id

**Purpose**: Update candidate's interview stage for a specific application

**Path Parameters**:
- `id` (integer, required): Candidate ID

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "applicationId": 1,
  "currentInterviewStep": 3
}
```

**Request Fields**:
- `applicationId` (integer, required): Application ID from candidate data
- `currentInterviewStep` (integer, required): Interview step ID (not name) of target column

**Success Response** (`200 OK`):
```json
{
  "message": "Candidate stage updated successfully",
  "data": {
    "id": 1,
    "positionId": 1,
    "candidateId": 1,
    "applicationDate": "2024-06-04T13:34:58.304Z",
    "currentInterviewStep": 3,
    "notes": null,
    "interviews": []
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid application ID or interview step format
- `404 Not Found`: Application not found
- `500 Internal Server Error`: Server error

**Important Notes**:
- `currentInterviewStep` must be the step `id` (integer), not the step `name` (string)
- Match candidate's `currentInterviewStep` (name) to column's step `id` when updating
- Use `applicationId` from candidate data, not candidate ID

---

## Data Flow

### Initial Load
1. User navigates to `/positions/:id`
2. Component extracts `id` from URL parameter
3. Component calls `getInterviewFlowByPosition(id)` and `getCandidatesByPosition(id)` in parallel
4. On success:
   - Store interview steps in state, sorted by `orderIndex`
   - Store candidates in state
   - Map candidates to columns by matching `currentInterviewStep` (name) to step `name`
5. Render kanban board with columns and cards

### Drag and Drop Flow
1. User drags candidate card
2. User drops card in target column
3. Component identifies target step `id` from column data
4. Component calls `updateCandidateStage(candidateId, applicationId, stepId)` optimistically
5. Update local state immediately (move card to new column)
6. On API success: Confirm update (optional: show success message)
7. On API error: Revert card position, show error message

### Error Scenarios
1. **Position Not Found**: Display "Position not found" message, provide link back to positions list
2. **Network Error**: Display "Unable to load position data. Please try again."
3. **Update Failure**: Revert card position, display "Failed to update candidate stage. Please try again."

---

## Dependencies

### Required Libraries
- **React Router DOM**: Already installed (`^6.23.1`)
- **React Bootstrap**: Already installed (`^2.10.2`)
- **Bootstrap**: Already installed (`^5.3.3`)
- **React Bootstrap Icons**: Already installed (`^1.11.4`)

### Recommended Libraries (To Install)
- **Drag and Drop**: 
  - Option 1: `react-beautiful-dnd` (`npm install react-beautiful-dnd @types/react-beautiful-dnd`)
  - Option 2: `@dnd-kit/core` (`npm install @dnd-kit/core @dnd-kit/sortable`)
- **HTTP Client**: 
  - Option 1: `axios` (already used in `candidateService.js`)
  - Option 2: Native `fetch` API (no installation needed)

### Environment Variables
- `REACT_APP_API_URL`: API base URL (default: `http://localhost:3010`)

---

## Design Mockups Reference

**Expected Result Visual Reference**:
![Position Detail Kanban Board](position.jpg)

This image shows the expected kanban board layout with:
- Position title displayed at the top ("Senior Backend Engineer Position")
- Four columns representing interview stages (in Spanish):
  - "Llamada telefónica" (Phone Call)
  - "Entrevista técnica" (Technical Interview)
  - "Entrevista cultural" (Cultural Interview)
  - "Entrevista manager" (Manager Interview)
- Candidate cards showing:
  - Candidate full name
  - Visual score indicators (green circles representing rating)
- Cards distributed across columns based on their current interview stage

**Design Specifications**:
- **Desktop View**: Columns displayed horizontally, scrollable if needed
- **Mobile View**: Columns stack vertically, full width
- **Card Design**: Bootstrap Card component with shadow, hover effects
- **Back Arrow**: Left-aligned, clickable, uses Bootstrap Icons
- **Score Display**: Visual indicators (circles) representing candidate scores/ratings

---

## Open Questions / Clarifications Needed

1. **Route Path**: Should the route be `/positions/:id` or `/position/:id`? (Current API uses `/position/:id` but frontend uses `/positions` plural)
2. **Drag Library**: Which drag-and-drop library should be used? (`react-beautiful-dnd` vs `@dnd-kit/core`)
3. **Score Display**: Should scores be displayed as integers or allow decimals? (API returns number, could be decimal)
4. **Empty State**: Should empty columns be hidden or always visible?
5. **Position ID Source**: How to get position ID in `Positions.tsx`? (Currently using mock data, need to integrate with API)

---

## Implementation Checklist

### Phase 1: Setup and Routing
- [ ] Install drag-and-drop library
- [ ] Create `PositionDetail.tsx` component skeleton
- [ ] Add route to App.tsx or routing config
- [ ] Update `Positions.tsx` to navigate to detail page
- [ ] Create `positionService.ts` with API functions

### Phase 2: Data Loading
- [ ] Implement API calls in service
- [ ] Add loading states to component
- [ ] Add error handling
- [ ] Test API integration

### Phase 3: Kanban Board UI
- [ ] Render position title and back arrow
- [ ] Render columns from interview steps
- [ ] Render candidate cards in columns
- [ ] Style with Bootstrap
- [ ] Test responsive design

### Phase 4: Drag and Drop
- [ ] Implement drag functionality
- [ ] Implement drop functionality
- [ ] Implement API call on drop
- [ ] Add optimistic updates
- [ ] Add error handling and revert

### Phase 5: Testing
- [ ] Write unit tests for component (100% coverage)
- [ ] Write unit tests for service
- [ ] Test error scenarios
- [ ] Test responsive behavior
- [ ] Manual testing on different browsers

### Phase 6: Polish
- [ ] Add accessibility features
- [ ] Improve error messages
- [ ] Add loading indicators
- [ ] Code review and refactoring
- [ ] Documentation updates

---

## Related Documentation

- **Frontend Architecture**: `docs/project-analysis/project-frontend-architecture.md`
- **Backend Architecture**: `docs/project-analysis/project-backend-architecture.md`
- **Data Model**: `docs/project-analysis/project-data-model.md`
- **API Documentation**: `docs/project-analysis/project-api.md`
- **Testing Rules**: `.cursor/rules/testing-rules.mdc`

---

## Notes

- **API Endpoint Discrepancy**: The requirement mentions `PUT /candidates/:id/stage`, but the actual implementation uses `PUT /candidates/:id`. Use the actual endpoint.
- **Route Naming**: API uses `/position` (singular) but frontend may use `/positions` (plural). Ensure consistency.
- **Step ID vs Name**: When updating stage, use step `id` (integer), not step `name` (string). Match candidate's `currentInterviewStep` (name) to step `id` when determining target.
- **Application ID**: The update endpoint requires `applicationId`, which is provided in the candidates response. Use this value, not candidate ID.

---

## Definition of Done

- [ ] All acceptance criteria met
- [ ] Component implemented and tested
- [ ] 100% test coverage achieved
- [ ] Code reviewed and approved
- [ ] Documentation updated
- [ ] No console errors or warnings
- [ ] Responsive design verified on mobile and desktop
- [ ] Accessibility requirements met
- [ ] Performance requirements met
- [ ] Integration tested end-to-end


```


Added references to the expected result image in the enriched requirement document:

1. **In the Context section** (early in the document): Added a link to the visual reference
2. **In the Design Mockups Reference section**: Added the image with a description of what it shows
3. **Updated the Candidate Cards section**: Updated to reflect the visual score indicators (green circles) shown in the image

The image reference (`docs/requirement/position.jpg`) is now integrated into the document, making it easy for developers to see the expected kanban board design with:
- Position title at the top
- Four columns for interview stages
- Candidate cards with names and visual score indicators (green circles)
- The overall layout and styling

The document now includes both the visual reference and detailed technical specifications for implementation.

