# Deployment Guide (Beginner Friendly)

## What is Docker?
Imagine you want to run this app on your friend's computer. You'd usually have to install Node.js, set up a database, configure versions, and hope nothing breaks. It's a headache.

**Docker** solves this by packaging the entire application (code, database, settings) into "Containers".
- A **Container** is like a lightweight virtual computer that has everything the app needs to run.
- If it works on my machine with Docker, it will work on your machine with Docker. Guaranteed.

**Docker Compose** is a tool that lets us run multiple containers (Frontend, Backend, Database) at the same time with one command.

## Prerequisites
1.  **Install Docker Desktop**: Download it from [docker.com](https://www.docker.com/products/docker-desktop/). It provides the engine to run containers.

## Quick Start (The "Magic" Command)

1.  **Open your Terminal** (Command Prompt or PowerShell on Windows).
2.  **Navigate to the project folder**:
    ```bash
    cd DrawLab
    ```
3.  **Run the app**:
    ```bash
    docker-compose up --build
    ```
    - `up`: Start the containers.
    - `--build`: Re-build the containers if you changed any code.

4.  **Wait**: You will see a lot of text scrolling. This is normal! It's downloading the database, installing dependencies, and starting the servers.
5.  **Done**: When you see "Server is running on port 5001", you are ready!

## Accessing the App
- **Frontend (The App)**: Open your browser and go to `http://localhost:3000`.
- **Backend (The API)**: `http://localhost:5001` (You usually don't visit this directly).
- **Keycloak (Login System)**: `http://localhost:8080`.

## Understanding `docker-compose.yaml`
This file tells Docker what to do. Let's break it down:

```yaml
services:
  # 1. The Database for Keycloak
  postgres:
    image: postgres:15 # Use the official Postgres image

  # 2. The Database for our App
  drawlab-db:
    image: postgres:15
    ports:
      - "5433:5432" # We map port 5433 on your computer to 5432 inside the container

  # 3. The Authentication Server
  keycloak:
    image: quay.io/keycloak/keycloak:23.0.0
    ports:
      - "8080:8080"

  # 4. Our Backend Code
  backend:
    build: ./backend # Build the code in the 'backend' folder
    ports:
      - "5001:5001"
    depends_on:
      - drawlab-db # Wait for the DB to start first

  # 5. Our Frontend Code
  frontend:
    build: ./frontend # Build the code in the 'frontend' folder
    ports:
      - "3000:3000"
```

## Common Issues & Fixes

### "Port is already in use"
**Error**: `Bind for 0.0.0.0:5001 failed: port is already allocated`.
**Meaning**: Another program (maybe an old version of this app) is already using that port.
**Fix**:
1.  Stop all running containers: `docker-compose down`.
2.  Check if you have other terminals open running the app.
3.  Restart: `docker-compose up`.

### "Connection Refused"
**Error**: Backend says `ECONNREFUSED` when trying to connect to the database.
**Meaning**: The database container hasn't finished starting up yet.
**Fix**: Just wait! The backend is configured to retry automatically, or you can restart the backend container.
