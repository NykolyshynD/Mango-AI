# Mango AI Core

Mango AI Core is a Dockerized AI-powered backend system for generating structured PDF documents with LLM agents.

The project combines a TypeScript/Express backend, a Python FastAPI LLM service, PostgreSQL, Redis, Prisma, LangGraph/LangChain, Groq API, Playwright, and PDF-safe HTML rendering.

This repository currently focuses on the backend, LLM pipeline, document generation, authentication, database persistence, and local Docker-based development environment.

Frontend development will be added separately.

---

## Repository Description

AI-powered document generation backend with Express, FastAPI, Prisma, PostgreSQL, Redis, Docker, LLM agents, and PDF-safe HTML rendering.

---

## Features

- User registration and login
- JWT-based authentication
- AI agent interaction endpoint
- LLM-powered document generation
- Custom-style document generation
- PDF-safe HTML rendering
- User-specific document folders
- Document metadata storage in PostgreSQL
- Message history storage
- Prisma migrations
- Redis integration
- Docker Compose setup for local development
- Backend-to-LLM service communication
- Local PDF file generation with metadata persistence

---

## Architecture

```txt
Client / API Consumer
        |
        v
TypeScript Express Backend
  - Authentication
  - User management
  - Message history
  - Document metadata
  - Prisma database access
  - LLM service communication
        |
        v
Python FastAPI LLM Service
  - LLM agents
  - Prompt orchestration
  - Content generation
  - HTML rendering
  - PDF generation
        |
        v
Generated PDF Documents

PostgreSQL stores users, messages, documents, and metadata.
Redis is available for caching, queues, or future agent state improvements.
```

What This Project Demonstrates
Service-oriented backend architecture
JWT authentication and user-specific data ownership
TypeScript backend development with Express
Python LLM service development with FastAPI
LLM agent orchestration with LangChain / LangGraph
PDF-safe HTML document generation
Prisma ORM with PostgreSQL
Dockerized local development environment
Backend-to-service communication
Persistent document and message storage
Practical integration of AI agents into a real backend system

Tech Stack
Backend
Node.js
TypeScript
Express
Prisma
PostgreSQL
Redis
JWT Authentication

LLM Service
Python
FastAPI
LangChain
LangGraph
Groq API
Playwright
HTML-to-PDF generation

Infrastructure
Docker
Docker Compose
PostgreSQL 16
Redis 7
Project Structure
Mango-AI/
  backend/
    configs/
    controllers/
    services/
    prisma/
    Dockerfile
    package.json
    .env.example

  LLM/
    agents/
    utilities/
    server.py
    requirements.txt
    Dockerfile
    .env.example

  docker-compose.yml
  README.md
Environment Variables

Create separate .env files for the backend and LLM service.

Backend Environment

Create:

backend/.env

Example:

DATABASE_URL=postgresql://mango:mango@postgres:5432/mango
REDIS_URL=redis://redis:6379
LLM_URL=http://llm:8000
ACCESS_TOKEN_JWT=your_jwt_secret_here
PORT=9000
LLM Service Environment

Create:

LLM/.env

Example:

GROQ_API_KEY=your_groq_api_key_here
PEXELS_KEY=your_pexels_api_key_here
Run with Docker

Make sure Docker Desktop is running.

From the project root, run:

docker compose up --build

Or run in detached mode:

docker compose up -d
Service URLs

Backend API:

http://localhost:9000

LLM service:

http://localhost:8000
Stop the Project
docker compose down
View Logs

All services:

docker compose logs -f

Backend only:

docker compose logs -f backend

LLM service only:

docker compose logs -f llm
Docker Services

The project runs the following services:

Service	Description
postgres	PostgreSQL database
redis	Redis server
llm	Python FastAPI LLM service
backend	TypeScript Express API
Database

The project uses PostgreSQL with Prisma ORM.

Prisma migrations are applied automatically when the backend container starts:

npx prisma migrate deploy

Prisma Client is generated during Docker build:
npx prisma generate

Main API Routes
User Routes
POST    /api/v1/user/register
POST    /api/v1/user/login
GET     /api/v1/user/account
DELETE  /api/v1/user/logout
Agent Routes
POST    /api/v1/agent/call
POST    /api/v1/agent/templates
GET     /api/v1/agent/templates
GET     /api/v1/agent/templates/by-name
DELETE  /api/v1/agent/templates/by-name
Document Routers
GET     /api/v1/documents/
POST    /api/v1/from-existing-template
POST    /api/v1/from-user-template
Message Router
GET     /api/v1/messages/


Note: Some route names are planned to be cleaned up in future versions.

Document Storage

Generated PDF documents are saved into user-specific folders on the local Desktop.

Docker Compose mounts the host Desktop folder into the LLM container:

volumes:
  - ${HOME}/Desktop:/root/Desktop

Generated documents appear on the host machine in folders like:

~/Desktop/Mango-AI-Documents-user@example.com/
Document Generation Flow
User request
    |
    v
Express backend receives authenticated request
    |
    v
Backend forwards request metadata to FastAPI LLM service
    |
    v
LLM service generates structured content
    |
    v
Design/style agents prepare document rendering instructions
    |
    v
HTML renderer creates PDF-safe HTML
    |
    v
Playwright converts HTML to PDF
    |
    v
Document metadata is stored in PostgreSQL
    |
    v
Backend returns response to the user
Development Status

Current version includes:

Backend service
LLM service
PostgreSQL database
Redis server
User authentication
AI document generation
Custom-style document generation
PDF rendering
Document metadata storage
Message history
Docker-based local setup

Frontend is not included in this version.

Planned Improvements
Frontend application

License
This project is currently personal development work.