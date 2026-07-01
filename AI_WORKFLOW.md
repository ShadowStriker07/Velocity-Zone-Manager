# AI Workflow Documentation

# Candidate

**Name:** Ashish Singh

**Project:** Velocity Zone Manager

---

# Overview

AI was used as an engineering assistant throughout the development of this project. Every AI-generated suggestion was manually reviewed, tested, and modified before being committed to the project.

Multiple AI assistants were used for different tasks, including debugging, architecture discussions, code review, documentation, and frontend-backend integration.

---

# AI Tools Used

- ChatGPT (OpenAI)
- DeepSeek
- Claude 4.6 (Anthropic)

Each tool was used as a development assistant. Final implementation decisions were always made manually after testing.

---

# Question 1

## Where did AI help you the most?

AI significantly accelerated debugging and integration between the React frontend and Flask backend.

Examples:

- JWT Authentication debugging
- Axios request configuration
- OpenLayers GeoJSON conversion
- Docker configuration
- PostgreSQL connection issues
- Flask migration debugging
- GeoJSON payload validation
- React component improvements
- API error analysis
- README preparation

Instead of generating complete features automatically, AI was mainly used to identify bugs, explain framework behavior, and suggest possible solutions.

---

# Question 2

## One example where AI gave an incorrect suggestion

During Docker configuration, an AI assistant initially suggested that the frontend 404 error was caused by a missing backend route.

After manually inspecting the backend using:

```bash
flask routes
```

I confirmed that the endpoint already existed.

The actual issue was caused by Docker configuration and missing database migrations, not routing.

I rejected the initial suggestion, investigated the logs manually, and resolved the real issue.

This demonstrates that AI suggestions were always verified before implementation.

---

# Question 3

## How did you validate AI generated code?

Every AI-generated suggestion was validated by:

- Running the application locally
- Testing Docker containers
- Checking browser Developer Tools
- Inspecting Flask logs
- Reviewing Docker logs
- Testing REST APIs manually
- Running PostgreSQL queries
- Comparing frontend payloads with backend expectations
- Verifying GeoJSON rendering on the map

No AI-generated code was accepted without testing.

---

# Question 4

## What improvements did AI enable?

AI helped reduce development and debugging time for:

- Docker Compose configuration
- Flask JWT Authentication
- PostgreSQL migrations
- GeoJSON serialization
- Polygon rendering
- OpenLayers integration
- API payload validation
- Error handling
- Project documentation

It also helped improve project structure, maintainability, and overall code quality.

---

# Development Process

Typical workflow:

1. Implement a feature manually.
2. Test the feature.
3. Use AI to analyze issues or review the implementation.
4. Verify every AI suggestion manually.
5. Modify the code where necessary.
6. Retest the application.
7. Commit only verified working code.

---

# Tools Used

### Development

- VS Code
- Docker
- Docker Compose
- PostgreSQL
- Flask
- React
- OpenLayers
- Git

### AI Assistants

- ChatGPT
- DeepSeek
- Claude 4.6

---

# Human Decisions

The following implementation decisions were made manually after reviewing AI suggestions:

- Choosing GeoJSON geometry format
- JWT authentication flow
- Docker networking configuration
- PostgreSQL migration execution
- API endpoint verification
- Polygon rendering logic
- Error handling strategy
- Database schema validation

---

# Conclusion

AI acted as a software engineering assistant rather than an automatic code generator.

ChatGPT, DeepSeek, and Claude 4.6 were used to assist with debugging, reviewing, and explaining implementation details.

All major implementation decisions, debugging, testing, validation, and final code integration were completed manually before submission.