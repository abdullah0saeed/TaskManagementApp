# Premium Task Management Web Application

A full-stack, enterprise-grade task management web application built on the MERN stack with **TypeScript** implemented across both the frontend and backend. It features a responsive dark-themed glassmorphism user interface with support for fluid drag-and-drop operations, task search, advanced filtering, task pagination, file attachments, and complete automated test coverages.

---

## 🚀 Key Features

### Core Requirements

- **User Authentication**: Secure registration and login endpoints with passwords hashed using `bcryptjs` and session persistence managed via JWT tokens.
- **Task CRUD**: Complete CRUD (Create, Read, Update, Delete) capability for tasks.
- **Data Security**: Strict ownership checks; authenticated users can only view, edit, upload to, or delete their own tasks and attachments.
- **Search & Filters**: Search tasks by title with partial regex match and filter tasks by status and priority.
- **Aesthetic UI**: Responsive dark glassmorphism dashboard styled with **Tailwind CSS v4** and `lucide-react` icons. Supports mobile and desktop layouts, loading spinner states, error banners, and empty board messages.
- **Validation**: Strict request validation using **Zod** schemas on the backend, converting malformed inputs into clear error codes and messages.

### Bonus Features (100% Implemented)

- **TypeScript Implementation**: End-to-end type safety covering database schemas, API controllers, request/response models, and frontend component props.
- **Drag & Drop**: Interactive Kanban board utilizing native HTML5 drag-and-drop. Dragging tasks between status columns ("To Do", "In Progress", "Done") updates their status in real-time.
- **Pagination**: Dual-mode viewport supporting visual **Kanban Board** and a **Paginated List View**. The paginated list calls backend pagination parameters (`page` and `limit`) to navigate records cleanly.
- **Task Attachments**: Upload and download files to tasks using `multer` on the backend. Files are stored securely on the backend under `uploads/` and can be attached, downloaded, or deleted from individual task cards.
- **Automated Tests**: 17 complete integration tests written with **Jest** and **Supertest** covering all registration, login, and task CRUD endpoints.
- **Docker Support**: Container configurations (`Dockerfile`) for both frontend and backend, orchestrated by a root `docker-compose.yml` defining services for the React client, Express API, and a MongoDB container.

---

## 📁 Project Structure

```text
electroPi/
├── backend/
│   ├── src/
│   │   ├── config/             # Database connection setup
│   │   ├── controllers/        # Business logic for auth & tasks
│   │   ├── middleware/         # Auth verification, upload & request validation
│   │   ├── models/             # Mongoose schemas (User, Task, Attachment)
│   │   ├── routes/             # Express routes (auth.routes, task.routes)
│   │   ├── schemas/            # Zod validation schemas
│   │   ├── tests/              # Jest integration tests (auth, task)
│   │   ├── app.ts              # Express application setup (without port bindings)
│   │   └── server.ts           # Server runner connecting DB and listening
│   ├── Dockerfile
│   ├── jest.config.js
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/         # Auth, Navbar, TaskBoard, TaskCard, TaskModal
│   │   ├── types/              # Type definitions (ITask, IAttachment)
│   │   ├── utils/              # Axios API setup with request interceptors
│   │   ├── App.tsx             # Main React entry component
│   │   ├── index.css           # Tailwind v4 directives & custom glassmorphism styles
│   │   └── main.tsx            # DOM initialization
│   ├── Dockerfile
│   ├── index.html              # HTML with SEO tags
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docker-compose.yml          # Services orchestrator
└── README.md
```

---

## 🛠️ Prerequisites

To run the application locally or via Docker, ensure you have the following installed:

- **Node.js** (v18.x or v20.x recommended)
- **MongoDB** (Running locally on default port `27017` or accessible remotely)
- **Docker & Docker Compose** (Only required if running via container orchestration)

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

Create a `.env` file in the `backend` folder based on `backend/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/electropi-task-manager
JWT_SECRET=supersecretkeychangeinproduction
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Frontend Environment

The frontend uses the API base URL. In development, it defaults to `http://localhost:5000/api`. If you deploy it or use custom network configurations, configure the `VITE_API_URL` environment variable.

---

## 🚀 Running the Application

### Method 1: Using Docker Compose (Recommended)

This runs the React frontend, Express backend, and MongoDB database simultaneously in isolated containers.

1. Navigate to the root directory `electroPi`.
2. Build and start the services:
   ```bash
   docker-compose up --build
   ```
3. Access the services:
   - **Frontend UI**: [http://localhost](http://localhost) (mapped to port 80)
   - **Backend API**: [http://localhost:5000/api](http://localhost:5000/api)

### Method 2: Running Locally

Ensure you have a MongoDB instance running locally at `mongodb://127.0.0.1:27017/electropi-task-manager`.

1. **Setup Backend**:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

   _The backend will run on [http://localhost:5000](http://localhost:5000)._

2. **Setup Frontend**:
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```
   _The frontend will run on [http://localhost:5173](http://localhost:5173)._

---

## 🧪 Running Tests

The backend includes a comprehensive test suite covering the entire API.

To run the backend tests:

1. Ensure your MongoDB service is running (tests connect to `mongodb://127.0.0.1:27017/electropi-task-manager-test`).
2. Run the test command from the `backend/` folder:
   ```bash
   cd backend
   npm run test
   ```

---

## 🌐 Main API Endpoints

### Authentication Routes

- `POST /api/auth/register` - Create user. Request payload: `{ name, email, password }`. Returns token and user object.
- `POST /api/auth/login` - Verify user. Request payload: `{ email, password }`. Returns token and user object.

### Task Management Routes (JWT Protected)

- `GET /api/tasks` - Retrieve tasks. Query params: `page`, `limit`, `search`, `status`, `priority`.
- `POST /api/tasks` - Create task. Request payload: `{ title, description, status, priority, dueDate }`.
- `GET /api/tasks/:id` - Fetch task by ID.
- `PUT /api/tasks/:id` - Update task details.
- `DELETE /api/tasks/:id` - Delete task and its associated disk attachments.

### Task Attachment Routes (JWT Protected)

- `POST /api/tasks/:id/attachments` - Upload a single attachment. Expects `multipart/form-data` with key `file`.
- `DELETE /api/tasks/:id/attachments/:attachmentId` - Delete attachment by ID from db and delete physical file from server storage.

---

## 🔍 Known Issues or Incomplete Items

- **None**: All core and optional bonus requirements (TypeScript, Drag & Drop, Pagination, Attachments, Integration Tests, and Docker orchestration) are fully implemented, verified, and compiling successfully.

---

## 🛠️ Libraries, Online References, and AI Tools Disclosure

### 1. Libraries & Frameworks Used

#### Frontend
- **React v19**: Core JavaScript library for building the user interface.
- **Vite v8**: Extremely fast build tool and development server.
- **Tailwind CSS v4**: Utility-first CSS framework for modern design patterns (including dark-themed glassmorphism layout).
- **Lucide React**: For scalable vector icons.
- **Axios**: HTTP client for API requests and response interceptors.
- **Oxlint**: High-performance JavaScript/TypeScript linter.

#### Backend
- **Express v4**: Fast, unopinionated minimalist web framework for Node.js.
- **Mongoose v8**: MongoDB object modeling tool (ODM) for schema validation and querying.
- **Zod**: TypeScript-first schema declaration and validation library.
- **Multer**: Middleware for handling `multipart/form-data` uploads (attachments).
- **jsonwebtoken**: For generating and verifying user session JSON Web Tokens.
- **bcryptjs**: For secure password hashing.
- **CORS**: Middleware to enable Cross-Origin Resource Sharing.
- **dotenv**: Module to load environment variables from a `.env` file.

#### Development & Testing
- **TypeScript**: Shared static typing across the client and server.
- **Jest**: Testing framework for JavaScript and TypeScript.
- **Supertest**: Library for testing Node.js HTTP servers.
- **ts-node-dev**: Node.js development tool that restarts when files change.

### 2. Online References
- **[React Documentation](https://react.dev/)**: Used for React 19 patterns and structure.
- **[Tailwind CSS v4 Docs](https://tailwindcss.com/docs)**: Reference for Tailwind v4 directives and CSS configuration.
- **[MDN HTML Drag and Drop API](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API)**: Reference for implementing native drag-and-drop behavior.
- **[Mongoose Documentation](https://mongoosejs.com/docs/)**: Guide for defining subdocuments, schemas, and query helpers.
- **[Docker Documentation](https://docs.docker.com/)**: Reference for multi-container orchestration with Docker Compose.

### 3. AI Tools Used
- **Antigravity**: Google DeepMind's agentic AI coding assistant, powered by Gemini models, used to scaffold, debug, and optimize application features, write integration tests, and review TypeScript structures.

