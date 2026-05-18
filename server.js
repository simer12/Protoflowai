const express = require('express');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3002;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection Pool
let pool;
let fallbackMode = false;
const fallbackStore = {
  users: [],
  projects: [],
  projectSteps: []
};
const fallbackNextIds = {
  userId: 1,
  projectId: 1,
  stepId: 1
};

function normalizeFallbackId(value) {
  const numericValue = Number(value);
  return Number.isNaN(numericValue) ? value : numericValue;
}

function createFallbackPool() {
  return {
    getConnection: async () => ({
      execute: async (sql, params = []) => {
        const trimmed = sql.trim().replace(/\s+/g, ' ');

        if (trimmed.startsWith('CREATE DATABASE IF NOT EXISTS')) {
          return [[]];
        }

        if (trimmed.startsWith('CREATE TABLE IF NOT EXISTS')) {
          return [[]];
        }

        if (trimmed.startsWith('SELECT id FROM users WHERE email = ?')) {
          const email = params[0];
          const user = fallbackStore.users.find(u => u.email === email);
          return [[user ? { id: user.id } : undefined].filter(Boolean)];
        }

        if (trimmed.startsWith('INSERT INTO users')) {
          const [email, password, username] = params;
          const newUser = {
            id: fallbackNextIds.userId++,
            email,
            password,
            username,
            created_at: new Date().toISOString()
          };
          fallbackStore.users.push(newUser);
          return [{ insertId: newUser.id }];
        }

        if (trimmed.startsWith('SELECT * FROM users WHERE email = ?')) {
          const email = params[0];
          const users = fallbackStore.users.filter(u => u.email === email);
          return [users];
        }

        if (trimmed.startsWith('SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC')) {
          const userId = normalizeFallbackId(params[0]);
          const projects = fallbackStore.projects
            .filter(p => p.user_id === userId)
            .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
          return [projects];
        }

        if (trimmed.startsWith('INSERT INTO projects')) {
          const [user_id, title, description, api_key] = params;
          const project = {
            id: fallbackNextIds.projectId++,
            user_id,
            title,
            description,
            api_key,
            generated_code: '',
            current_step: 'api_input',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          fallbackStore.projects.push(project);
          return [{ insertId: project.id }];
        }

        if (trimmed.startsWith('SELECT * FROM projects WHERE id = ? AND user_id = ?')) {
          const [projectIdParam, userIdParam] = params;
          const projectId = normalizeFallbackId(projectIdParam);
          const userId = normalizeFallbackId(userIdParam);
          const projects = fallbackStore.projects.filter(p => p.id === projectId && p.user_id === userId);
          return [projects];
        }

        if (trimmed.startsWith('SELECT * FROM project_steps WHERE project_id = ?')) {
          const projectId = normalizeFallbackId(params[0]);
          const steps = fallbackStore.projectSteps.filter(step => step.project_id === projectId);
          return [steps];
        }

        if (trimmed.startsWith('SELECT id FROM projects WHERE id = ? AND user_id = ?')) {
          const [projectIdParam, userIdParam] = params;
          const projectId = normalizeFallbackId(projectIdParam);
          const userId = normalizeFallbackId(userIdParam);
          const project = fallbackStore.projects.find(p => p.id === projectId && p.user_id === userId);
          return [[project ? { id: project.id } : undefined].filter(Boolean)];
        }

        if (trimmed.startsWith('UPDATE projects SET')) {
          const projectId = normalizeFallbackId(params[params.length - 2]);
          const userId = normalizeFallbackId(params[params.length - 1]);
          const project = fallbackStore.projects.find(p => p.id === projectId && p.user_id === userId);
          if (project) {
            const assignments = trimmed.match(/SET (.*) WHERE/)[1].split(',').map(s => s.trim());
            let index = 0;
            assignments.forEach(assign => {
              const field = assign.split('=')[0].trim();
              project[field] = params[index++];
            });
            project.updated_at = new Date().toISOString();
          }
          return [[]];
        }

        if (trimmed.startsWith('DELETE FROM projects WHERE id = ? AND user_id = ?')) {
          const [projectIdParam, userIdParam] = params;
          const projectId = normalizeFallbackId(projectIdParam);
          const userId = normalizeFallbackId(userIdParam);
          const index = fallbackStore.projects.findIndex(p => p.id === projectId && p.user_id === userId);
          const affectedRows = index >= 0 ? 1 : 0;
          if (index >= 0) {
            fallbackStore.projects.splice(index, 1);
            fallbackStore.projectSteps = fallbackStore.projectSteps.filter(step => step.project_id !== projectId);
          }
          return [{ affectedRows }];
        }

        if (trimmed.startsWith('INSERT INTO project_steps')) {
          const [projectIdParam, step_id, content, approved, feedback] = params;
          const project_id = normalizeFallbackId(projectIdParam);
          let step = fallbackStore.projectSteps.find(s => s.project_id === project_id && s.step_id === step_id);
          if (step) {
            step.content = content || '';
            step.approved = Boolean(approved);
            step.feedback = feedback || '';
            step.updated_at = new Date().toISOString();
          } else {
            step = {
              id: fallbackNextIds.stepId++,
              project_id,
              step_id,
              content: content || '',
              approved: Boolean(approved),
              feedback: feedback || '',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            fallbackStore.projectSteps.push(step);
          }
          return [[]];
        }

        console.warn('Fallback DB does not support SQL:', trimmed);
        return [[]];
      },
      release: () => {}
    })
  };
}

// Initialize database
async function initializeDatabase() {
  try {
    // First, create a connection WITHOUT database name to create the database
    const tempConnection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    try {
      // Create database if it doesn't exist
      await tempConnection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'protoflow_ai'}`);
      console.log('✓ Database created or already exists');
    } finally {
      await tempConnection.end();
    }

    // Now create the pool with the database name
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'protoflow_ai',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Now create the tables
    const connection = await pool.getConnection();
    try {
      // Create users table
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          username VARCHAR(100) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create projects table
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS projects (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          title VARCHAR(255) NOT NULL,
          description TEXT,
          api_key VARCHAR(255),
          generated_code LONGTEXT,
          current_step VARCHAR(50) DEFAULT 'api_input',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // Create project steps table (to store generated content for each step)
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS project_steps (
          id INT AUTO_INCREMENT PRIMARY KEY,
          project_id INT NOT NULL,
          step_id VARCHAR(50) NOT NULL,
          content LONGTEXT,
          approved BOOLEAN DEFAULT FALSE,
          feedback TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
          UNIQUE KEY unique_project_step (project_id, step_id)
        )
      `);

      console.log('✓ Database tables initialized successfully');
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('✗ Database initialization failed:', error.message);
    console.log('\n⚠️  MySQL might not be running or could not initialize. Running in fallback mode using an in-memory store.');
    console.log('   1. MySQL-backed persistence will not be available.');
    console.log('   2. Data will be lost when the server restarts.');
    console.log('   3. Restart with MySQL running for full persistence.\n');
    fallbackMode = true;
    pool = createFallbackPool();
  }
}

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Middleware to check if database is initialized
const checkDatabase = (req, res, next) => {
  if (!pool) {
    return res.status(503).json({ 
      error: 'Database connection unavailable. Please ensure MySQL is running and try again.',
      hint: 'Start MySQL from XAMPP Control Panel and refresh the page.'
    });
  }
  next();
};

// Auth Routes

/**
 * POST /api/auth/signup
 * Register a new user
 */
app.post('/api/auth/signup', checkDatabase, async (req, res) => {
  const { email, password, username } = req.body;

  if (!email || !password || !username) {
    return res.status(400).json({ error: 'Email, password, and username are required' });
  }

  try {
    const connection = await pool.getConnection();
    
    // Check if user already exists
    const [existingUser] = await connection.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      connection.release();
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const [result] = await connection.execute(
      'INSERT INTO users (email, password, username) VALUES (?, ?, ?)',
      [email, hashedPassword, username]
    );

    const userId = result.insertId;

    // Generate JWT token
    const token = jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: '30d' });

    connection.release();

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: userId, email, username }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * POST /api/auth/login
 * Login user
 */
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const connection = await pool.getConnection();

    // Find user
    const [users] = await connection.execute('SELECT * FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      connection.release();
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      connection.release();
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });

    connection.release();

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, username: user.username }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Project Routes

/**
 * GET /api/projects
 * Get all projects for the authenticated user
 */
app.get('/api/projects', verifyToken, checkDatabase, async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const [projects] = await connection.execute(
      'SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC',
      [req.userId]
    );

    connection.release();

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * POST /api/projects
 * Create a new project
 */
app.post('/api/projects', verifyToken, async (req, res) => {
  const { title, description, projectPrompt, apiKey } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    const connection = await pool.getConnection();

    const [result] = await connection.execute(
      'INSERT INTO projects (user_id, title, description, api_key) VALUES (?, ?, ?, ?)',
      [req.userId, title, description || '', apiKey || '']
    );

    const projectId = result.insertId;
    connection.release();

    res.status(201).json({
      message: 'Project created successfully',
      projectId,
      project: { id: projectId, user_id: req.userId, title, description }
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/projects/:projectId
 * Get a specific project
 */
app.get('/api/projects/:projectId', verifyToken, async (req, res) => {
  const { projectId } = req.params;

  try {
    const connection = await pool.getConnection();

    const [projects] = await connection.execute(
      'SELECT * FROM projects WHERE id = ? AND user_id = ?',
      [projectId, req.userId]
    );

    if (projects.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Project not found' });
    }

    // Get project steps
    const [steps] = await connection.execute(
      'SELECT * FROM project_steps WHERE project_id = ?',
      [projectId]
    );

    connection.release();

    const project = projects[0];
    project.steps = steps;

    res.json(project);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * PUT /api/projects/:projectId
 * Update a project
 */
app.put('/api/projects/:projectId', verifyToken, checkDatabase, async (req, res) => {
  const { projectId } = req.params;
  const { title, description, current_step, generated_code } = req.body;

  try {
    const connection = await pool.getConnection();

    // Verify ownership
    const [projects] = await connection.execute(
      'SELECT id FROM projects WHERE id = ? AND user_id = ?',
      [projectId, req.userId]
    );

    if (projects.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Project not found' });
    }

    const updateFields = [];
    const updateValues = [];

    if (title !== undefined) {
      updateFields.push('title = ?');
      updateValues.push(title);
    }
    if (description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(description);
    }
    if (current_step !== undefined) {
      updateFields.push('current_step = ?');
      updateValues.push(current_step);
    }
    if (generated_code !== undefined) {
      updateFields.push('generated_code = ?');
      updateValues.push(generated_code);
    }

    if (updateFields.length > 0) {
      updateValues.push(projectId, req.userId);
      const query = `UPDATE projects SET ${updateFields.join(', ')} WHERE id = ? AND user_id = ?`;
      await connection.execute(query, updateValues);
    }

    connection.release();

    res.json({ message: 'Project updated successfully' });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * DELETE /api/projects/:projectId
 * Delete a project
 */
app.delete('/api/projects/:projectId', verifyToken, async (req, res) => {
  const { projectId } = req.params;

  try {
    const connection = await pool.getConnection();

    const [result] = await connection.execute(
      'DELETE FROM projects WHERE id = ? AND user_id = ?',
      [projectId, req.userId]
    );

    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * POST /api/projects/:projectId/steps/:stepId
 * Save a project step
 */
app.post('/api/projects/:projectId/steps/:stepId', verifyToken, async (req, res) => {
  const { projectId, stepId } = req.params;
  const { content, approved, feedback } = req.body;

  try {
    const connection = await pool.getConnection();

    // Verify project ownership
    const [projects] = await connection.execute(
      'SELECT id FROM projects WHERE id = ? AND user_id = ?',
      [projectId, req.userId]
    );

    if (projects.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Project not found' });
    }

    // Insert or update step
    await connection.execute(
      `INSERT INTO project_steps (project_id, step_id, content, approved, feedback) 
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
       content = VALUES(content), 
       approved = VALUES(approved), 
       feedback = VALUES(feedback)`,
      [projectId, stepId, content || '', approved || false, feedback || '']
    );

    connection.release();

    res.json({ message: 'Step saved successfully' });
  } catch (error) {
    console.error('Save step error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Serve static files from the dist directory (React build)
app.use(express.static('./dist'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// SPA fallback - serve index.html for any non-API routes
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.resolve('./dist/index.html'));
  }
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  
  // Initialize database
  try {
    await initializeDatabase();
    if (!fallbackMode) {
      console.log('Database tables initialized successfully');
    }
  } catch (error) {
    console.error('Failed to initialize database:', error.message);
    console.log('Continuing in fallback mode. Endpoints remain available.');
  }
});
