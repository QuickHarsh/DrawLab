# DrawLab - Real-Time Collaborative Whiteboard

DrawLab is a powerful, real-time collaborative whiteboard application built with React, Node.js, Socket.io, and Keycloak. It allows multiple users to draw, chat, and collaborate on a shared canvas in real-time.

## 🚀 Features

-   **Real-Time Collaboration**: See other users' drawings and cursors in real-time.
-   **Multi-User Support**: Collaborate with multiple users on the same board.
-   **Drawing Tools**:
    -   Freehand drawing with adjustable brush size and colors.
    -   Undo/Redo functionality.
    -   Clear board.
-   **Live Chat**: Integrated chat for communicating with team members.
-   **User Authentication**: Secure login and registration using Keycloak (OpenID Connect).
-   **Session Management**: Create unique sessions or join existing ones via ID.
-   **Email Invitations**: Invite colleagues directly via email.
-   **Export**: Save your work as an Image (PNG) or PDF.
-   **Premium UI/UX**: Modern, glassmorphic design with smooth animations.

## 🛠 Tech Stack

### Frontend
-   **React** (TypeScript)
-   **Fabric.js** (Canvas manipulation)
-   **Socket.io Client** (Real-time communication)
-   **Bootstrap 5** (UI Framework)
-   **Keycloak JS** (Authentication)

### Backend
-   **Node.js** & **Express**
-   **Socket.io** (WebSocket server)
-   **Nodemailer** (Email services)

### Infrastructure
-   **Docker** (Containerization for Keycloak)
-   **Keycloak** (Identity and Access Management)

## 📦 Setup & Installation

### Prerequisites
-   Node.js (v14+)
-   Docker (for Keycloak)

### 1. Start Keycloak (Authentication)
Run the following command to start Keycloak in a Docker container:
```bash
docker-compose up -d
```
*Keycloak will be available at `http://localhost:8080`.*

**Setup Keycloak Realm & Client:**
You can use the provided script to automatically configure Keycloak:
```bash
chmod +x setup-keycloak.sh
./setup-keycloak.sh
```
*This creates the `drawlab` realm, `drawlab-app` client, and a test user (`testuser`/`password`).*

To enable user registration:
```bash
chmod +x enable-registration.sh
./enable-registration.sh
```

### 2. Start the Backend
Navigate to the `backend` directory:
```bash
cd backend
npm install
npm run dev
```
*The backend server will run on `http://localhost:5001`.*

### 3. Start the Frontend
Navigate to the `frontend/drawlab` directory:
```bash
cd frontend/drawlab
npm install
npm start
```
*The application will open at `http://localhost:3000`.*

## 🧪 Testing

1.  Open `http://localhost:3000` in your browser.
2.  Login with `testuser` / `password` (or register a new account).
3.  Click **"Create Whiteboard"**.
4.  Copy the Session ID from the URL or click the **Invite** button to send an email.
5.  Open a new Incognito window or a different browser.
6.  Join the session using the ID.
7.  Start drawing! You will see updates in real-time.

## 📸 Screenshots

*(Screenshots to be added)*

## 📄 License
MIT
