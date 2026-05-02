# ProtoFlow AI - Authentication & Database Setup Guide

## Quick Start

### Prerequisites
- Node.js installed
- XAMPP installed with MySQL running

### Step 1: Start XAMPP and MySQL

1. Open XAMPP Control Panel
2. Start **Apache** and **MySQL**
3. Verify MySQL is running on `localhost:3306`

### Step 2: Create Database

1. Open **phpMyAdmin** (usually at `http://localhost/phpmyadmin`)
2. Create a new database named `protoflow_ai`
3. The tables will be created automatically when the server starts

### Step 3: Install Dependencies

```bash
npm install
```

This installs all frontend and backend dependencies.

### Step 4: Configure Environment Variables

Update `.env` file in the root directory:

```
VITE_API_ENDPOINT=http://localhost:3002
```

Update `.env.server` file in the root directory:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=protoflow_ai
PORT=3002
JWT_SECRET=your-secret-key-change-this-in-production
```

### Step 5: Start the Application

**Option 1: Run both frontend and backend together**
```bash
npm run dev:all
```

**Option 2: Run separately**

Terminal 1 (Frontend):
```bash
npm run dev
```

Terminal 2 (Backend):
```bash
npm run server
```

### Step 6: Access the Application

- Frontend: `http://localhost:5174`
- Backend API: `http://localhost:3002`

### Step 7: Create an Account

1. Go to `http://localhost:5174`
2. Click "Sign up"
3. Create a new account with:
   - Username
   - Email
   - Password
4. Login with your credentials

## Features

### Authentication
- Secure user signup and login
- JWT token-based authentication
- Password hashing with bcryptjs
- Token stored in localStorage

### Project History (ChatGPT-like Sidebar)
- View all your projects
- Click to switch between projects
- Delete projects
- Create new projects
- Timestamps for each project
- Dark theme sidebar

### Backend API Endpoints

**Authentication:**
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login user

**Projects:**
- `GET /api/projects` - Get all user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:projectId` - Get specific project
- `PUT /api/projects/:projectId` - Update project
- `DELETE /api/projects/:projectId` - Delete project
- `POST /api/projects/:projectId/steps/:stepId` - Save project step

## Database Schema

### users table
```
id (INT, Primary Key)
email (VARCHAR, UNIQUE)
password (VARCHAR, hashed)
username (VARCHAR)
created_at (TIMESTAMP)
```

### projects table
```
id (INT, Primary Key)
user_id (INT, Foreign Key)
title (VARCHAR)
description (TEXT)
api_key (VARCHAR)
generated_code (LONGTEXT)
current_step (VARCHAR)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

### project_steps table
```
id (INT, Primary Key)
project_id (INT, Foreign Key)
step_id (VARCHAR)
content (LONGTEXT)
approved (BOOLEAN)
feedback (TEXT)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

## Troubleshooting

### MySQL Connection Error
- Check XAMPP is running
- Verify DB_HOST, DB_USER, DB_PASSWORD in .env.server
- Make sure `protoflow_ai` database exists

### "Cannot find module" errors
- Run `npm install` again
- Delete `node_modules` folder and `package-lock.json`, then run `npm install`

### Port already in use
- Frontend: Change port in `vite.config.js` if 5173/5174 is in use
- Backend: Change PORT in `.env.server` if 3002 is in use

### CORS errors
- Make sure backend is running on `http://localhost:3002`
- Check `VITE_API_ENDPOINT` matches backend URL

## Next Steps

1. Create an account
2. Start a new project
3. Follow the SDLC workflow
4. Your projects will be saved in the database
5. Previous projects will appear in the sidebar

## Production Deployment

Before deploying to production:
1. Change JWT_SECRET in `.env.server`
2. Use environment-specific database
3. Set proper CORS origins
4. Use HTTPS/SSL
5. Set secure cookie flags
6. Use proper database password
7. Deploy backend to production server
8. Update VITE_API_ENDPOINT for production API URL
