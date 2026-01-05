# Intelligent Course Assistant

An AI-powered educational platform that helps students access university resources and manage their coursework through an intelligent agent system.

## Overview

This project demonstrates an educational scenario where:
- **LMS Platform** (Web UI): Students access courses, assignments, and materials
- **Smart Agent**: AI assistant that helps students leverage university resources
- **Research & Library MCP Server**: Provides access to library resources (books, journals, digital assets)
- **Student Workspace MCP Server**: Manages student projects and collaboration status

## Architecture

The system consists of four main components:

1. **LMS UI** (`lms-ui/`): React-based web interface
2. **Smart Agent** (`agent/`): Python-based AI agent using LangGraph
3. **Research Library MCP Server** (`mcp-servers/research-library/`): TypeScript MCP server for library resources
4. **Student Workspace MCP Server** (`mcp-servers/student-workspace/`): TypeScript MCP server for project management

## Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- Google AI API key (for Gemini)
- Asgardeo account (for authentication)

## Quick Start

### 1. Set Up Environment Variables

Copy the example environment files:

```bash
# Root level
cp .env.example .env

# Agent
cp agent/.env.example agent/.env

# LMS UI
cp lms-ui/.env.example lms-ui/.env
```

Edit each `.env` file with your credentials.

### 2. Start MCP Servers

```bash
# Research Library Server
cd mcp-servers/research-library
npm install
npm run dev

# Student Workspace Server (in another terminal)
cd mcp-servers/student-workspace
npm install
npm run dev
```

### 3. Start the Agent

```bash
cd agent
python -m venv venv
source venv/bin/activate  # On Windows: venv\\Scripts\\activate
pip install -r requirements.txt
python main.py --api --host localhost --jwks-url https://localhost:9443/oauth2/jwks --port 8010
```

### 4. Start the LMS UI

```bash
cd lms-ui
npm install
npm run dev
```

The UI will be available at `http://localhost:3000`.

## Example Queries

- "Find resources for my History assignment on the Internet"
- "I need books about AI Ethics for my Computer Science course"
- "Check the status of my group project for PHYS-305"
- "Find resources about quantum computing and show my project collaboration status"

## Project Structure

```
intelligent-course-assistant/
├── agent/                  # Smart Agent (Python/LangGraph)
├── lms-ui/                # LMS Platform UI (React)
├── mcp-servers/
│   ├── research-library/  # Library Resources MCP Server
│   └── student-workspace/ # Student Projects MCP Server
└── README.md
```

## License

MIT
