# Project Management Application

A full-stack Kanban-style project management application built with Node.js, Express, MongoDB, and React.

## Features

- **Authentication**: Register, Login, and JWT-based protection with Refresh Token mechanism.
- **Project Management**: Create projects, invite members via email, and manage project details.
- **Board Management**: Create multiple boards (columns) within projects.
- **Task Management**: Create tasks, assign them to members, set priorities, and track activity history.
- **Collaboration**: Add comments to tasks for team communication.
- **Filtering & Search**: Filter tasks by status and priority, or search by title and description.
- **API Documentation**: Integrated Swagger UI for API exploration.

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, Swagger.
- **Frontend**: React.js, React Bootstrap, Lucide React, Axios.

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (Running locally or a MongoDB Atlas URI)

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd project-management
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/pm-tool
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=1h
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRE=7d
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```
Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Project

### Start Backend
```bash
cd backend
npm run dev
```
The server will run at `http://localhost:5000`.

### Start Frontend
```bash
cd frontend
npm run dev
```
The application will be available at `http://localhost:5173`.

## API Documentation

Once the backend is running, you can access the interactive API documentation (Swagger) at:
**[http://localhost:5000/api-docs](http://localhost:5000/api-docs)**

---

## Folder Structure

```text
├── backend
│   ├── src
│   │   ├── config      # Database and Swagger config
│   │   ├── controllers # API logic
│   │   ├── middleware  # Auth and error handlers
│   │   ├── models      # Mongoose schemas
│   │   ├── routes      # API endpoints
│   │   └── server.js   # Entry point
└── frontend
    ├── src
    │   ├── api         # Axios instance
    │   ├── components  # Reusable UI components
    │   ├── context     # Auth state management
    │   ├── pages       # Main application views
    │   └── App.jsx     # Routing
```
