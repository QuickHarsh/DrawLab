# DrawLab - Real-Time Collaborative Whiteboard

DrawLab is a powerful real-time collaborative whiteboard application designed for seamless teamwork. It allows multiple users to draw, chat, and collaborate on a shared canvas in real-time.

![DrawLab Overview](./whiteboard.jpg)

## 🚀 Key Features

- **Real-time Collaboration**: See other users' drawings and cursors in real-time.
- **Multi-User Support**: Collaborate with multiple users in the same session.
- **Drawing Tools**: Freehand drawing, shapes, colors, and stroke width adjustments.
- **Chat System**: Integrated real-time chat for communication.
- **User Authentication**: Secure login and signup via Keycloak.
- **Session Management**: Create, save, and manage multiple whiteboard sessions.
- **Responsive Design**: Works seamlessly across different devices.

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Fabric.js/Konva, Bootstrap
- **Backend**: Node.js, Express, Socket.io
- **Database**: PostgreSQL, TypeORM
- **Authentication**: Keycloak
- **DevOps**: Docker, Docker Compose

## 📚 Documentation

We have detailed documentation available for different aspects of the project:

- **[Backend Documentation](docs/backend.md)**: API routes, database schema, and socket events.
- **[Frontend Documentation](docs/frontend.md)**: Project structure, components, and routing.
- **[System Architecture](docs/architecture.md)**: High-level architecture and data flow diagrams.
- **[Deployment Guide](docs/deployment.md)**: Instructions for setting up and running the project using Docker.

## 🏁 Quick Start

The easiest way to get started is using Docker Compose.

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/DrawLab.git
    cd DrawLab
    ```

2.  **Start the application**:
    ```bash
    docker-compose up --build
    ```

3.  **Access the app**:
    - Frontend: [http://localhost:3000](http://localhost:3000)
    - Backend: [http://localhost:5001](http://localhost:5001)

For more detailed setup instructions, please refer to the [Deployment Guide](docs/deployment.md).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the ISC License.