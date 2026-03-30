# Troubleshooting Guide

## Common Errors & Solutions

### 1. Content Security Policy (CSP) Errors

**Errors you're seeing:**
```
Loading the font '<URL>' violates the following Content Security Policy directive
```

**Cause:** These are **NOT from your code**. They're from browser extensions:
- `sharebx.js` - Browser extension
- `content.js` - Browser extension

**Solution:**
1. Open browser in **Incognito/Private mode** (extensions disabled)
2. Or disable browser extensions temporarily
3. These errors don't affect your app functionality

---

### 2. 404 Error for student-dashboard

**Error:**
```
Failed to load resource: the server responded with a status of 404 (Not Found)
```

**Cause:** Server not running on port 5000

**Solution:**
1. Make sure MongoDB is running (or using cloud Atlas)
2. Start the server:
   ```powershell
   node server.js
   ```
3. You should see:
   ```
   🚀 Server running on port 5000
   📂 Visit http://localhost:5000
   ✅ MongoDB connected
   ```

---

### 3. MongoDB Authentication Failed

**Error:**
```
MongoServerError: bad auth : authentication failed
```

**Cause:** Wrong MongoDB password in `.env` file

**Solution:**
1. Open `.env` file
2. Update with correct password:
   ```
   MONGODB_URI=mongodb+srv://saigadu999:YOUR_CORRECT_PASSWORD@cluster0.vnuafen.mongodb.net/?appName=Cluster0
   ```
3. Or use local MongoDB:
   ```
   MONGODB_URI=mongodb://localhost:27017/adaptive-learning
   ```

---

### 4. Connection to Chrome DevTools

**Error:**
```
Connecting to 'http://127.0.0.1:5500/.well-known/appspecific/com.chrome.devtools.json' violates CSP
```

**Cause:** Live Server extension trying to connect

**Solution:**
- This is harmless, from VS Code Live Server extension
- Ignore it or disable Live Server extension
- Use `node server.js` instead of Live Server

---

## How to Start the App Correctly

### Step 1: Start MongoDB (if using local)
```powershell
net start MongoDB
```

### Step 2: Start Node.js Server
```powershell
node server.js
```

### Step 3: Open Browser
```
http://localhost:5000
```

### Available Routes:
- `http://localhost:5000/` - Home page
- `http://localhost:5000/login` - Login/Register
- `http://localhost:5000/teacher-dashboard` - Teacher portal
- `http://localhost:5000/student-dashboard` - Student portal

---

## Quick Start (Windows)

Just double-click `start.bat` in the project folder!

---

## Testing the App

### Register a Teacher:
1. Go to http://localhost:5000/login
2. Click "Register here"
3. Fill in:
   - Name: Test Teacher
   - Email: teacher@test.com
   - Password: password123
   - Role: Teacher
4. Click Register

### Register a Student:
1. Open new incognito window
2. Go to http://localhost:5000/login
3. Click "Register here"
4. Fill in:
   - Name: Test Student
   - Email: student@test.com
   - Password: password123
   - Role: Student
5. Click Register

---

## Files Overview

### Backend:
- `server.js` - Main Express server
- `routes/auth.js` - Login/Register endpoints
- `routes/materials.js` - PDF upload & management
- `routes/students.js` - Student progress tracking
- `models/User.js` - User database schema
- `models/Material.js` - Material database schema
- `middleware/auth.js` - Session authentication

### Frontend:
- `index.html` - Landing page
- `login.html` - Login/Register page
- `teacher-dashboard.html` - Teacher interface
- `student-dashboard.html` - Student interface
- `api.js` - Frontend API helper (connects to backend)
- `teacher.js` - Teacher dashboard logic
- `student.js` - Student dashboard logic
- `styles.css` - All styling

### Configuration:
- `.env` - Environment variables (MongoDB, port, etc.)
- `package.json` - Node.js dependencies

---

## Port Already in Use?

If you see:
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill that process (replace PID with actual number)
taskkill /PID <PID> /F

# Or change port in .env
PORT=3000
```

---

## Still Having Issues?

1. Check terminal for error messages
2. Make sure all files are in the same directory
3. Run `npm install` again
4. Clear browser cache
5. Try incognito mode
6. Check MongoDB connection string in `.env`

---

## Success Checklist

- ✅ MongoDB running (or cloud Atlas connected)
- ✅ Server shows "Server running on port 5000"
- ✅ Server shows "MongoDB connected"
- ✅ Can access http://localhost:5000
- ✅ Can access http://localhost:5000/login
- ✅ Browser console has no red errors (except extension warnings)

---

**Note:** Ignore ALL errors from `sharebx.js` and `content.js` - these are browser extensions, not your code!
