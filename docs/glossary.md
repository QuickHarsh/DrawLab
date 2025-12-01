# Glossary of Terms

Here are simple definitions for the technical terms used in this project.

## General Web Terms

- **Client**: The user's computer or browser (e.g., Chrome, Firefox). It "asks" for data.
- **Server**: A powerful computer that runs the backend code. It "serves" data to the client.
- **API (Application Programming Interface)**: A set of rules that allows the Client to talk to the Server. It's like a menu in a restaurant—you order items (requests) and get food (responses).
- **HTTP Request**: A message sent from Client to Server. Common types:
    - `GET`: "Give me data."
    - `POST`: "Here is new data, save it."
    - `PUT`: "Update this existing data."
    - `DELETE`: "Remove this data."
- **JSON (JavaScript Object Notation)**: A text format used to send data. It looks like this: `{"name": "Harsh", "age": 25}`.

## React & Frontend

- **SPA (Single Page Application)**: A website that doesn't reload the whole page when you click links. It just updates the content dynamically (like Gmail or Facebook).
- **Component**: A reusable piece of UI code (e.g., a Button, a Navbar).
- **Prop (Property)**: Data passed from a parent component to a child component. Like passing arguments to a function.
- **State**: Data that lives inside a component and changes over time (e.g., the current value of a text input).
- **Hook**: A special function in React (starts with `use`) that lets you use features like State.

## Backend & Database

- **Endpoint**: A specific URL in the API (e.g., `/api/login`).
- **Middleware**: Code that runs *before* the main controller logic. Example: "Check if the user is logged in before letting them see the whiteboard."
- **SQL (Structured Query Language)**: The language used to talk to databases like PostgreSQL.
- **ORM (Object-Relational Mapper)**: A tool (like TypeORM) that lets you write database queries using normal code (JavaScript/Python) instead of SQL.

## Real-Time & DevOps

- **WebSocket**: A communication protocol that keeps a connection open between Client and Server, allowing instant data transfer (unlike HTTP, which opens and closes).
- **Socket.io**: A library that makes using WebSockets easy.
- **Docker**: A tool that packages an app and its environment into a "Container" so it runs the same everywhere.
- **Container**: A lightweight, standalone package of software that includes everything needed to run it.
