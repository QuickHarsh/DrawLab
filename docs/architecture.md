# System Architecture

## High-Level Architecture

The DrawLab application follows a standard client-server architecture with real-time capabilities.

```mermaid
graph TD
    Client[Client (React)] -->|HTTP/REST| API[Backend API (Express)]
    Client <-->|WebSocket| Socket[Socket.io Server]
    API -->|SQL| DB[(PostgreSQL)]
    API -->|Auth| Keycloak[Keycloak Identity Provider]
    Socket -->|Broadcast| Client2[Other Clients]
```

## Components

### 1. Frontend (Client)
- **Responsibility**: Renders the UI, handles user input, manages local state, and communicates with the backend.
- **Key Technologies**: React, Fabric.js/Konva, Socket.io-client.

### 2. Backend (Server)
- **Responsibility**:
    - **REST API**: Handles CRUD operations for whiteboards, user management, and invitations.
    - **Socket Server**: Manages real-time connections, broadcasts drawing events, and handles room (session) logic.
- **Key Technologies**: Node.js, Express, Socket.io.

### 3. Database
- **Responsibility**: Persists application data (whiteboards, user metadata).
- **Technology**: PostgreSQL.

### 4. Identity Provider
- **Responsibility**: Handles user authentication and authorization.
- **Technology**: Keycloak.

## Data Flow

### Real-time Drawing Flow
1.  **User Action**: User draws a line on the canvas.
2.  **Local Update**: The canvas is updated immediately on the user's screen.
3.  **Socket Emit**: The client emits a `draw` event to the server with the path data.
4.  **Server Broadcast**: The server receives the event and broadcasts it to all other clients in the same `sessionId`.
5.  **Remote Update**: Other clients receive the `draw` event and render the new path on their canvas.

### Whiteboard Saving Flow
1.  **User Action**: User clicks "Save" or auto-save triggers.
2.  **API Call**: Client sends a PUT request to `/api/whiteboards/:id` with the serialized canvas data (JSON).
3.  **Database Update**: The backend updates the `data` column in the `Whiteboard` table.
4.  **Confirmation**: Server responds with success status.

## Deployment Architecture

The application is containerized using Docker and orchestrated with Docker Compose.

- **Container 1**: `frontend` (Nginx/Node)
- **Container 2**: `backend` (Node.js)
- **Container 3**: `drawlab-db` (PostgreSQL)
- **Container 4**: `keycloak` (Identity Provider)
- **Container 5**: `postgres` (Keycloak DB)

All containers communicate via a shared Docker network (`keycloak-network`).
