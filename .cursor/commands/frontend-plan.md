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
