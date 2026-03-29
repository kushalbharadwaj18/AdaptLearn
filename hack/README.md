# 🎓 Adaptive Learning Explanation System

## Project Overview

An AI-based Adaptive Learning Explanation System that helps teachers personalize explanations automatically. The system converts study materials into three explanation modes (Simple, Standard, Advanced) and provides performance-based recommendations to students.

## 🌟 Key Features

### For Teachers:
- **PDF Upload**: Upload any study material in PDF format
- **AI-Powered Generation**: Automatically generates 3 explanation levels
- **Quiz Creation**: Auto-generates 5 assessment questions per material
- **Student Dashboard**: Monitor student progress and learning patterns
- **Analytics**: Track engagement, success rates, and mode distribution

### For Students:
- **Three Learning Modes**:
  - **Simple Mode**: Easy language, step-by-step explanations, basic examples
  - **Standard Mode**: Regular classroom-level explanations
  - **Advanced Mode**: Deep explanations, real-world applications, higher-level thinking
- **Adaptive Recommendations**: System recommends modes based on quiz performance
- **Flexible Learning**: Switch between modes anytime
- **Progress Tracking**: View learning history and statistics

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- A modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

#### Option 1: Full-Stack Setup (Recommended)

1. **Install MongoDB**:
   - Download from: https://www.mongodb.com/try/download/community
   - Install and start MongoDB service:
     ```bash
     # Windows (run as Administrator)
     net start MongoDB
     ```

2. **Install Node.js Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment**:
   - The `.env` file is already created with default settings
   - Update `JWT_SECRET` for production use

4. **Start the Server**:
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Or production mode
   npm start
   ```

5. **Access the Application**:
   - Open browser: `http://localhost:5000`
   - Login page: `http://localhost:5000/login.html`

#### Option 2: Frontend Only (Demo Mode)

1. **Open the application**:
   - Navigate to the project folder
   - Double-click `index.html` to open in your browser
   
2. **Note**: This mode uses localStorage only (no backend features)

## 📁 Project Structure

```
hack/
├── models/
│   ├── User.js            # User model (MongoDB)
│   └── Material.js        # Learning material model
├── routes/
│   ├── auth.js            # Authentication endpoints
│   ├── materials.js       # Material management endpoints
│   └── students.js        # Student & analytics endpoints
├── middleware/
│   └── auth.js            # JWT authentication middleware
├── uploads/
│   └── pdfs/              # Uploaded PDF files storage
├── server.js              # Express server
├── api.js                 # Frontend API helper
├── login.html             # Login/Register page
├── index.html             # Landing page
├── teacher-dashboard.html # Teacher portal
├── student-dashboard.html # Student portal
├── styles.css            # All styling
├── teacher.js            # Teacher functionality
├── student.js            # Student functionality
├── package.json          # Node.js dependencies
├── .env                  # Environment variables
├── .gitignore            # Git ignore file
└── README.md             # This file
```

## 💡 How to Use

### For Teachers:

1. **Upload Material**:
   - Go to Teacher Portal
   - Drag & drop a PDF or click "Choose PDF File"
   - Wait for AI processing (simulated)
   - Material is automatically converted to 3 modes

2. **View Materials**:
   - Navigate to "My Materials" section
   - See all uploaded materials
   - View details or delete materials

3. **Monitor Students**:
   - Check "Student Progress" section
   - View current modes, scores, and activity
   - Track which explanations work best

4. **View Analytics**:
   - See overall statistics
   - Monitor mode distribution
   - Track engagement and success rates

### For Students:

1. **Select Learning Mode**:
   - Choose from Simple, Standard, or Advanced mode
   - Start with Standard mode (default)

2. **Study Material**:
   - Browse available materials
   - Click to open and read content
   - Content adapts to your selected mode

3. **Take Quiz**:
   - After studying, take the assessment
   - Answer 5 multiple-choice questions
   - Get instant results

4. **Follow Recommendations**:
   - System suggests mode based on performance:
     - Score < 60%: Recommends Simple Mode
     - Score ≥ 80%: Recommends Advanced Mode
     - Score 60-79%: Continue Standard Mode
   - Accept or dismiss recommendations

5. **Track Progress**:
   - View "My Progress" section
   - See learning history
   - Monitor improvement over time

## 🤖 AI Integration (For Production)

**Current Implementation**: The prototype uses simulated AI content generation for demonstration purposes.

**For Real AI Integration**, replace the content generation functions with actual AI API calls:

### Option 1: OpenAI API

```javascript
async function generateContentFromPDF(filename, pdfText) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer YOUR_API_KEY`
        },
        body: JSON.stringify({
            model: "gpt-4",
            messages: [{
                role: "system",
                content: "You are an educational content generator..."
            }, {
                role: "user",
                content: `Generate Simple, Standard, and Advanced explanations for: ${pdfText}`
            }]
        })
    });
    
    return await response.json();
}
```

### Option 2: Google Gemini API

```javascript
async function generateWithGemini(pdfText) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: `Generate three explanation levels for: ${pdfText}`
                }]
            }]
        })
    });
    
    return await response.json();
}
```

### PDF Text Extraction

For extracting text from PDFs, use libraries like:
- **PDF.js**: Mozilla's open-source PDF renderer
- **pdf-lib**: Create and modify PDFs

```javascript
// Example with PDF.js
async function extractPDFText(file) {
    const pdf = await pdfjsLib.getDocument(URL.createObjectURL(file)).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
    }
### Backend (Current Implementation)
- **MongoDB** database for persistent storage
- **JWT tokens** for authentication
- **File system** for PDF storage in `uploads/pdfs/`
- Collections:
  - `users` - Teacher and student accounts
  - `materials` - Uploaded learning materials

### Frontend Fallback
- **localStorage** for offline/demo mode
- Materials uploaded by teachers
- Student progress and history

## 🔐 Authentication & Security

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Tokens**: 7-day expiration
- **Role-Based Access Control**: Teacher and Student roles
- **Protected Routes**: Middleware authentication
- **File Validation**: PDF only, 10MB limit
- **CORS Enabled**: Cross-origin resource sharing

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (student/teacher)
- `POST /api/auth/login` - Login and receive JWT token
- `GET /api/auth/me` - Get current authenticated user

### Materials (Teachers)
- `POST /api/materials/upload` - Upload PDF with title & subject
- `PUT /api/materials/:id/explanations` - Update explanation levels
- `PUT /api/materials/:id/quiz` - Update quiz questions
- `GET /api/materials` - Get all materials
- `GET /api/materials/:id` - Get single material
- `DELETE /api/materials/:id` - Delete material & PDF file

### Students
- `GET /api/students` - Get all students (teacher only)
- `PUT /api/students/mode` - Update learning mode
- `POST /api/students/progress` - Submit quiz results
- `GET /api/students/progress` - Get own progress
- `GET /api/students/analytics` - Get analytics (teacher only
The recommendation system uses the following criteria:

- **Score < 60%**: Low performance → Recommend **Simple Mode**
- **Score 60-79%**: Average performance → Continue **Standard Mode**
- **Score ≥ 80%**: High performance → Recommend **Advanced Mode**

Students can accept or dismiss recommendations at any time.

## 💾 Data Storage

Currently uses **localStorage** for data persistence:
- Materials uploaded by teachers
- Student progress and history
- Quiz results
- Mode preferences

**For production**: Migrate to a proper database (MongoDB, PostgreSQL, etc.)

## 🎨 Customization

### Changing Colors

Edit the CSS variables in `styles.css`:

```css
:root {
    --primary-color: #4f46e5;    /* Main theme color */
    --secondary-color: #7c3aed;   /* Secondary color */
    --simple-mode: #ff6b6b;       /* Simple mode color */
    --standard-mode: #4ecdc4;     /* Standard mode color */
    --advanced-mode: #95e1d3;     /* Advanced mode color */
### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** (jsonwebtoken) for authentication
- **Multer** for file uploads
- **bcryptjs** for password hashing
- **CORS** for cross-origin requests
- **express-validator** for input validation

### Frontend
- **HTML5, CSS3, JavaScript** (Vanilla)
- **Fetch API** for HTTP requests
- **localStorage** for token storage
- **Responsive Design**: Works on desktop, tablet, mobile

### DevOps
- **nodemon** for development auto-reload
- **dotenv** for environment configuration

Modify the `generateQuiz()` function in `teacher.js` to increase quiz length.

### Custom Recommendations

Adjust scoring thresholds in the `submitQuiz()` function in `student.js`.

## 🔧 Troubleshooting

**Issue**: Materials not showing for students
- **Solution**: Make sure to upload materials as a teacher first

**Issue**: Quiz not submitting
- **Solution**: Ensure all questions are answered before clicking "Submit Quiz"

**Issue**: Data disappeared after closing browser
- **Solution**: Check if localStorage is enabled in your browser settings

## 🚀 Future Enhancements

- Backend server with database
- Real AI integration (OpenAI, Gemini, Claude)
- Multi-language support
- Voice explanations
- Video content integration
- Parent portal for monitoring
- Mobile app version
- Collaborative learning features
- Gamification elements

## 📊 Technical Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Storage**: localStorage (Browser)
- **AI**: Simulated (Ready for API integration)
- **Responsive**: Works on desktop, tablet, mobile

## 🤝 Contributing

For hackathon purposes, feel free to:
1. Fork the project
2. Add features
3. Improve AI prompts
4. Enhance UI/UX
5. Add animations

## 📝 License

This project is created for educational hackathon purposes.

## 👥 Team

Developed for the Adaptive Learning Hackathon 2026

## 📧 Support

For questions or issues during the hackathon, reach out to the team!

---

**Remember**: This system is designed to support teachers, not replace them. It's a tool to make personalized learning accessible to every student in the classroom.

## 🎯 Hackathon Demo Tips

1. **Prepare Sample PDFs**: Have 2-3 PDFs ready to upload
2. **Show All Modes**: Demonstrate Simple, Standard, and Advanced explanations
3. **Take a Quiz**: Show the recommendation system in action
4. **Show Analytics**: Display teacher dashboard with fake student data
5. **Highlight Differentiation**: Emphasize how this differs from BYJU'S

### Key Points to Emphasize:
- ✅ Works with **any teacher-uploaded PDF** instantly
- ✅ **Real-time generation** vs pre-recorded content
- ✅ **Performance-based adaptation** vs one-size-fits-all
- ✅ **Classroom support tool** vs full course replacement
- ✅ **Teacher-controlled** but student-adaptive

Good luck with your hackathon! 🚀
