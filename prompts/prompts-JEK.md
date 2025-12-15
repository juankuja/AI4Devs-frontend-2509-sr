# Prompts

## Process to complete the exercise
It can be divided into the following stages:
1. Extraction of project information.
2. Creation of cursor rules and expert cursor agents.
3. Requirements analysis.
4. Creation of a cursor command for frontend development.
5. Planning.
6. Implementation.

---

### 1. Extraction of project information
The cursor command `/generate-project-analysis` was used, which makes use of the cursor agent `project-analist`. Both were previously defined.

See the chat: [Project information extraction](./exported-chats/01_project_analysis_request.md)

---

### 2. Creation of cursor rules and expert cursor agents

Cursor rules `frontend-rules`:
[Frontend rules](./exported-chats/02_01_frontend_cursor_rules_file_definition.md)

The cursor rules `frontend-engineer` was created and then the cursor command `frontend-plan`:
[Creation of frontend agents](./exported-chats/02_02_cursor_frontend_agent_definition.md)

The cursor rules `testing-rules` and the cursor agent `frontend-testing-expert` are created:
[Testing rules](./exported-chats/02_project_frontend_testing_rules.md)

In the generated `testing-rules` file, I added some extra rules that I considered important and that I have been using in previous exercises.

---

### 3. Requirements analysis
I used a cursor command `enrich-us`, which I had obtained from a previous AI4Devs workshop, to give the requirements a better format.

See the chat: [Requirements analysis](./exported-chats/03_requirements_document_enrichment.md)

---

### 4. Creation of a cursor command for frontend development
I created a cursor command `frontend-develop` to orchestrate the implementation process based on a previously defined implementation plan.

See the chat: [Creation of a cursor command for frontend development](./exported-chats/04_frontend_development_and_testing.md)

---

### 5. Planning
I used a cursor command `/frontend-plan` to generate an implementation plan based on the user story obtained in stage 3.

See the chat: [Planning](./exported-chats/05_frontend_plan_from_requirements.md)

---

### 6. Implementation
I used the cursor command `/frontend-develop`, created in stage 4, together with the plan obtained in stage 5 to implement the requirements.

See the chat: [Implementation](./exported-chats/06_position_detail_kanban_implement.md)

---