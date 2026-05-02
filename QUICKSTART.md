# 🚀 Quick Start - Authentication & Project History

## What's New

Your app now has:
✅ **User Authentication** - Login/Signup with secure passwords
✅ **Project History Sidebar** - ChatGPT-like interface to manage projects
✅ **User Database** - MySQL stores all your projects
✅ **Backend API** - Secure authentication and data management

## How to Get Started (3 Steps)

### Step 1: Start MySQL (CRITICAL!)

1. **Open XAMPP Control Panel**
   - Windows: Look for XAMPP in Start Menu
   - Or navigate to: `C:\xampp\xampp-control.exe`

2. **Click "Start" next to MySQL**
   - Wait for it to say "Running"
   - Port should show: 3306

![XAMPP Screenshot]
- Apache (optional)
- MySQL (START THIS!)

### Step 2: Run Backend Server

Open a Terminal in the project folder and run:
```bash
npm run server
```

You should see:
```
Server running on http://localhost:3002
Database tables initialized successfully
```

### Step 3: Open the App

Frontend is already running at:
```
http://localhost:5173
```

1. Click "Sign up"
2. Create account with:
   - Username: Your name
   - Email: your@email.com
   - Password: at least 6 chars
3. Click "Sign Up"

## What You'll See

### Login/Signup Page
- Beautiful gradient background
- Form validation
- Error messages for invalid inputs
- Switch between login and signup

### Main App (After Login)
```
┌─────────────────────────┬────────────────────────────┐
│  Project History        │                            │
│  (ChatGPT Sidebar)      │    SDLC Workflow           │
│                         │                            │
│  ✨ ProtoFlow AI        │  (Your existing app)       │
│  Welcome, [Username]    │                            │
│                         │                            │
│  [+ New Project]        │                            │
│                         │                            │
│  📄 Project 1           │                            │
│     Apr 30, 2:30 PM     │                            │
│                         │                            │
│  📄 Project 2           │                            │
│     Apr 29, 5:45 PM     │                            │
│                         │                            │
│  [... more projects]    │                            │
│                         │                            │
│  ─────────────────      │                            │
│  [Logout]               │                            │
└─────────────────────────┴────────────────────────────┘
```

## Features

### Project Sidebar
- **New Project** - Click to start fresh project
- **Project List** - Click any project to load it
- **Timestamps** - See when you last edited each project
- **Delete** - Hover and click trash icon to delete
- **Logout** - Sign out (bottom button)

### Project Management
- Projects auto-save to database
- All your projects persist across sessions
- When you logout and login again, all projects are still there
- Projects tied to your user account only

## Running Everything Together

**Option 1: Automatic (Recommended)**
```bash
npm run dev:all
```
This runs frontend + backend in one command

**Option 2: Manual (Separate Terminals)**

Terminal 1:
```bash
npm run dev
```

Terminal 2:
```bash
npm run server
```

## If Something Goes Wrong

### "Cannot connect to database"
✅ Check: MySQL is running in XAMPP
✅ Check: Database `protoflow_ai` exists in phpMyAdmin
✅ Check: .env.server has correct DB credentials

### "ECONNREFUSED on port 3006"
✅ Check: MySQL is running (see Step 1)
✅ Check: Run `npm run server` in project folder

### "Cannot login after signup"
✅ Check: Backend server is running
✅ Check: .env has `VITE_API_ENDPOINT=http://localhost:3002`
✅ Try: Hard refresh browser (Ctrl+Shift+R)

### "Projects not showing"
✅ Check: You're logged in
✅ Check: Backend is running
✅ Check: Create a new project first

## Architecture Overview

```
Frontend (React)
├── Login/Signup
├── Project History (Sidebar)
└── SDLC Workflow (App)
        ↓ (HTTP Requests)
Backend (Express)
├── Authentication
├── Project Management
└── Database Operations
        ↓ (Queries)
MySQL Database
├── users table
├── projects table
└── project_steps table
```

## Database Structure

Your data is organized:
- **Users**: Your account info (username, email, password)
- **Projects**: Each project you create
- **Project Steps**: Content for each step in a project (requirements, design, code, etc.)

All data is private to your account!

## Next Steps

1. ✅ Start MySQL in XAMPP
2. ✅ Run `npm run server`
3. ✅ Go to http://localhost:5173
4. ✅ Sign up and create your first project!
5. ✅ Use the sidebar to manage projects

## Support

If you encounter issues:
1. Check SETUP.md in the project root
2. Verify MySQL is running
3. Check .env.server file
4. Restart both frontend and backend
5. Clear browser cache (Ctrl+Shift+Delete)

---

**Enjoy building with ProtoFlow AI!** 🚀
