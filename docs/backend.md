# Backend Documentation

## Overview
The backend is the "brain" of the DrawLab application. It runs on a server (using Node.js) and handles three main things:
1.  **API Requests**: Like "Create a new whiteboard" or "Save this drawing".
2.  **Real-Time Communication**: Instantly sending your drawing strokes to other users (using Socket.io).
3.  **Database Management**: Storing your whiteboards and user data safely (using PostgreSQL).

## Tech Stack Explained
- **Node.js**: A runtime that allows us to run JavaScript outside of a browser (on the server).
- **Express.js**: A framework that makes it easy to create API routes (URLs like `/api/whiteboards`).
- **Socket.io**: A library that enables real-time, two-way communication between the browser and the server. It's what makes the "live" collaboration possible.
- **TypeORM**: A tool that helps us interact with the database using JavaScript classes instead of writing raw SQL queries.
- **PostgreSQL**: A powerful, open-source relational database where we store our data.

## API Documentation

### Base URL
All API requests start with: `http://localhost:5001/api`

### 1. Whiteboard Management
These endpoints are handled by `src/controllers/whiteboard.controller.ts`.

#### Create Whiteboard
- **URL**: `POST /whiteboards`
- **Purpose**: Creates a brand new whiteboard session.
- **How it works**:
    1.  The server receives a request with a `name`.
    2.  It identifies the user from their login token (`req.user.sub`).
    3.  It creates a new `Whiteboard` entry in the database with the user as the `ownerId`.
    4.  It returns the created whiteboard object.

#### Get All Whiteboards
- **URL**: `GET /whiteboards`
- **Purpose**: Lists all whiteboards the user has access to.
- **How it works**:
    1.  The server looks for all whiteboards where the user is either the **owner** OR a **collaborator**.
    2.  It returns a list of these whiteboards, sorted by the last update time.

#### Get Single Whiteboard
- **URL**: `GET /whiteboards/:id`
- **Purpose**: Loads a specific whiteboard.
- **How it works**:
    1.  The server looks for a whiteboard with the given `id`.
    2.  **Auto-Join Logic**: If the user is not the owner and not yet a collaborator, the server *automatically adds* them as a collaborator. This makes sharing links easy—just send the link, and anyone who clicks it gets access!

#### Save Whiteboard
- **URL**: `PUT /whiteboards/:id`
- **Purpose**: Saves the current state of the canvas.
- **How it works**:
    1.  The frontend sends the entire canvas data (as a JSON object) in the request body.
    2.  The server updates the `data` column of the whiteboard in the database.
    3.  This ensures that when you refresh the page, your drawing is still there.

### 2. Invitations
Handled by `src/controllers/invite.controller.ts`.

#### Send Invitation
- **URL**: `POST /invite`
- **Purpose**: Sends an email to a colleague with a link to the whiteboard.
- **How it works**:
    1.  The server uses `nodemailer` to send an email.
    2.  **Note**: In development, we use a test email service (Ethereal), so emails don't actually go to real inboxes. You can see the "Preview URL" in the server console to view the fake email.

## Real-Time Collaboration (Socket.io)

This is the magic part! Instead of waiting for you to click "Save", Socket.io sends data instantly.

### Core Concepts
- **Events**: Messages sent between client and server. For example, `draw` is an event.
- **Rooms**: We use "rooms" to group users. Each whiteboard session is a "room". When you join a whiteboard, you join that specific room. Messages in that room are only sent to people in that room.

### Key Events

| Event Name | Direction | Description |
| :--- | :--- | :--- |
| `join-session` | Client -> Server | Tells the server "I am looking at whiteboard X". The server adds the user to Room X. |
| `draw` | Client -> Server | "I just drew this line". Contains path data, color, and width. |
| `draw` | Server -> Client | "Someone else drew this line". The frontend receives this and draws it on your screen. |
| `cursor-move` | Client -> Server | "My mouse is at (x, y)". |
| `cursor-move` | Server -> Client | "User A's mouse is at (x, y)". The frontend updates the little name tag cursor. |

## Database Schema

We use a simple schema defined in `src/entities/Whiteboard.ts`.

### Whiteboard Entity
- **id**: A unique ID (UUID) like `123e4567-e89b...`.
- **name**: The title of your board.
- **data**: A big JSON object that holds every line, shape, and color on your canvas.
- **ownerId**: The ID of the user who created it.
- **collaboratorIds**: A simple list (array) of user IDs who have visited the board.
