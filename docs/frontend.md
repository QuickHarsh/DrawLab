# Frontend Documentation

## Overview
The frontend is what you see and interact with. It's built using **React**, which is a library for building user interfaces out of small, reusable pieces called **Components**.

## Key Concepts for Beginners

### Components
Think of components like LEGO bricks.
- A `Button` is a component.
- A `Navbar` is a component.
- The entire `Whiteboard` is a big component made of smaller ones.

### State (`useState`)
State is the "memory" of a component.
- Example: `const [color, setColor] = useState('black');`
- This means: "I remember that the current color is 'black'. If `setColor` is called, I will update the color and re-render the component to show the change."

### Hooks (`useEffect`, `useWhiteboard`)
Hooks are special functions that let us "hook into" React features.
- `useEffect`: "Do this when the component loads" (like fetching data).
- `useWhiteboard`: A custom hook we wrote that handles *all* the complex logic for the whiteboard (drawing, undo/redo, saving), so the UI components can stay simple.

## Project Structure Explained

```
frontend/src/
├── App.tsx         # The main container. It sets up Routing and Auth.
├── pages/          # Full pages that you navigate to.
│   ├── Board.tsx   # The main drawing page.
│   ├── Home.tsx    # The landing page.
│   └── Login.tsx   # The login page.
├── components/     # Reusable UI parts.
│   ├── whiteboard/ # Everything specific to the drawing board.
│   │   ├── Whiteboard.tsx  # The wrapper for the canvas.
│   │   ├── Toolbar.tsx     # The floating bar with tools (pencil, eraser).
│   │   └── CursorOverlay.tsx # Shows other users' cursors.
│   └── chat/       # The chat box widget.
├── hooks/          # Logic extracted out of components.
│   └── useWhiteboard.ts # The BRAIN of the frontend. Handles Fabric.js logic.
└── context/        # Global state (data shared across the whole app).
    └── AuthContext.tsx # Keeps track of "Is the user logged in?".
```

## Component Deep Dive

### 1. `Board.tsx` (`src/pages/Board.tsx`)
This is the main page for collaboration.
- **Responsibility**: It acts as a layout container.
- **What it does**:
    1.  It reads the `sessionId` from the URL (e.g., `/board/123`).
    2.  It renders the `Whiteboard` component.
    3.  It renders the `ChatBox` component on top.
    4.  It shows a "Copy Session ID" button so you can share the link.

### 2. `Whiteboard.tsx` (`src/components/whiteboard/Whiteboard.tsx`)
This is the visual area where drawing happens.
- **Responsibility**: Rendering the canvas and tools.
- **How it works**:
    - It uses the `useWhiteboard` hook to get access to the canvas and tools.
    - It renders the `<canvas>` HTML element (this is where the actual drawing pixels go).
    - It passes functions like `setColor` and `setToolType` down to the `Toolbar`.

### 3. `Toolbar.tsx` (`src/components/whiteboard/Toolbar.tsx`)
The floating menu with buttons.
- **Responsibility**: Letting the user choose tools.
- **Features**:
    - **Color Picker**: Updates the `color` state.
    - **Tool Switcher**: Switches between 'pencil', 'eraser', 'rectangle', etc.
    - **Invite Modal**: Opens a popup to send email invites.

## Authentication Flow (How Login Works)

1.  **User Clicks Login**: The app redirects you to the Keycloak login page.
2.  **Keycloak**: You enter your username/password on the Keycloak page (not our app).
3.  **Redirect**: Keycloak sends you back to our app with a special "Token".
4.  **AuthContext**:
    - The `AuthContext` sees this token.
    - It saves the token in memory.
    - It sets `isAuthenticated` to `true`.
5.  **Protected Routes**: Now that `isAuthenticated` is true, you are allowed to visit `/dashboard` and `/board`.

## The Canvas Logic (Fabric.js)
We use a library called **Fabric.js** (or Konva) to make drawing easier.
- Instead of managing pixels manually, Fabric.js lets us work with "Objects".
- When you draw a line, Fabric creates a "Path Object".
- We can move, resize, and change the color of this object easily.
- **Real-time**: When we receive a `draw` event from the server, we just tell Fabric: "Add this Path Object to the canvas", and it appears!
