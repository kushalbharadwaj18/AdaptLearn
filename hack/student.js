// Student Dashboard JavaScript - Connected to Backend API

let currentMaterial = null;
let currentQuiz = null;
let currentQuestionIndex = 0;
let quizAnswers = [];
let selectedMode = 'standard';

// Load saved mode from user data
const savedUser = API.getUser();
if (savedUser && savedUser.mode) {
    selectedMode = savedUser.mode;
}

// Navigation
document.querySelectorAll('.sidebar a[data-section]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();

        document.querySelectorAll('.sidebar a').forEach(a => a.classList.remove('active'));
        link.classList.add('active');

        const sectionId = link.dataset.section + '-section';
        document.querySelectorAll('.dashboard-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionId).classList.add('active');

        if (sectionId === 'learning-section') loadStudentMaterials();
        if (sectionId === 'progress-section') loadStudentProgress();
    });
});

// Mode Selection
async function selectMode(mode) {
    selectedMode = mode;

    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.querySelector(`[data-mode="${mode}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    // Update current mode display
    const modeName = mode.charAt(0).toUpperCase() + mode.slice(1);
    const modeBadge = document.getElementById('currentModeBadge');
    const modeDisplay = document.getElementById('currentModeDisplay');
    if (modeBadge) modeBadge.textContent = modeName + ' Mode';
    if (modeDisplay) modeDisplay.textContent = modeName;

    // Save to backend
    try {
        await API.updateStudentMode(mode);
        // Update local user data
        const user = API.getUser();
        if (user) {
            user.mode = mode;
            API.saveUser(user);
        }
    } catch (err) {
        console.error('Error saving mode:', err);
    }

    // Reload content if viewing a material
    if (currentMaterial) {
        loadContent(currentMaterial);
    }
}

// Load Materials from API
async function loadStudentMaterials() {
    const grid = document.getElementById('studentMaterialsGrid');
    grid.innerHTML = '<p>Loading materials...</p>';

    try {
        const data = await API.getMaterials();
        const materials = data.materials || [];

        if (materials.length === 0) {
            grid.innerHTML = '<p class="no-data">No study materials available yet. Check back later!</p>';
            return;
        }

        grid.innerHTML = materials.map(material => `
            <div class="material-card" onclick="openMaterial('${material._id}')">
                <div class="material-icon">📚</div>
                <h3>${material.title}</h3>
                <div class="material-meta">
                    <p>Subject: ${material.subject || 'General'}</p>
                    <p>Available in 3 modes</p>
                </div>
                <div class="material-actions">
                    <button class="btn btn-primary">Start Learning</button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Error loading materials:', err);
        grid.innerHTML = '<p class="no-data">Error loading materials. Please try again.</p>';
    }
}

// Open Material - fetch full details from API
async function openMaterial(id) {
    try {
        const data = await API.getMaterial(id);
        currentMaterial = data.material;

        if (!currentMaterial) return;

        // Hide materials list, show content view
        document.querySelector('.materials-list').style.display = 'none';
        document.getElementById('contentView').style.display = 'block';

        loadContent(currentMaterial);
    } catch (err) {
        console.error('Error opening material:', err);
        alert('Error loading material: ' + err.message);
    }
}

// Load Content based on selected mode
function loadContent(material) {
    document.getElementById('contentTitle').textContent = material.title;

    // Get explanation for selected mode
    const explanation = material.explanations ? material.explanations[selectedMode] : '';
    document.getElementById('contentBody').innerHTML = explanation || '<p>No explanation available for this mode yet.</p>';

    // Update mode badge
    const modeName = selectedMode.charAt(0).toUpperCase() + selectedMode.slice(1);
    document.getElementById('currentModeBadge').textContent = modeName + ' Mode';
}

// Close Content View
function closeContent() {
    document.querySelector('.materials-list').style.display = 'block';
    document.getElementById('contentView').style.display = 'none';
    currentMaterial = null;
}

// Start Quiz
function startQuiz() {
    if (!currentMaterial) return;

    if (!currentMaterial.quiz || currentMaterial.quiz.length === 0) {
        alert('No quiz available for this material yet.');
        return;
    }

    // Hide content view, show quiz view
    document.getElementById('contentView').style.display = 'none';
    document.getElementById('quizView').style.display = 'block';

    // Initialize quiz
    currentQuiz = currentMaterial.quiz;
    currentQuestionIndex = 0;
    quizAnswers = new Array(currentQuiz.length).fill(null);

    document.getElementById('totalQuestions').textContent = currentQuiz.length;

    showQuestion();
}

// Show Question
function showQuestion() {
    const question = currentQuiz[currentQuestionIndex];

    document.getElementById('currentQuestion').textContent = currentQuestionIndex + 1;
    document.getElementById('questionText').textContent = question.question;

    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = question.options.map((option, index) => `
        <div class="option ${quizAnswers[currentQuestionIndex] === index ? 'selected' : ''}" 
             onclick="selectOption(${index})">
            ${option}
        </div>
    `).join('');

    // Update navigation buttons
    document.getElementById('prevBtn').disabled = currentQuestionIndex === 0;
    document.getElementById('nextBtn').textContent =
        currentQuestionIndex === currentQuiz.length - 1 ? 'Submit Quiz' : 'Next';
}

// Select Option
function selectOption(optionIndex) {
    quizAnswers[currentQuestionIndex] = optionIndex;

    document.querySelectorAll('.option').forEach((opt, idx) => {
        opt.classList.toggle('selected', idx === optionIndex);
    });
}

// Previous Question
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showQuestion();
    }
}

// Next Question
function nextQuestion() {
    if (quizAnswers[currentQuestionIndex] === null) {
        alert('Please select an answer before proceeding.');
        return;
    }

    if (currentQuestionIndex < currentQuiz.length - 1) {
        currentQuestionIndex++;
        showQuestion();
    } else {
        submitQuiz();
    }
}

// Submit Quiz
async function submitQuiz() {
    // Check if all questions are answered
    if (quizAnswers.includes(null)) {
        alert('Please answer all questions before submitting.');
        return;
    }

    // Calculate score
    let correctAnswers = 0;
    currentQuiz.forEach((question, index) => {
        if (quizAnswers[index] === question.correctAnswer) {
            correctAnswers++;
        }
    });

    const score = correctAnswers;
    const totalQuestions = currentQuiz.length;
    const percentage = Math.round((score / totalQuestions) * 100);

    // Hide quiz, show results
    document.querySelector('.quiz-body').style.display = 'none';
    document.getElementById('quizResults').style.display = 'block';

    // Display results
    document.getElementById('scoreValue').textContent = `${score}/${totalQuestions}`;
    document.getElementById('scorePercentage').textContent = `${percentage}%`;

    // Determine recommendation
    let recommendation = '';
    let recommendedMode = selectedMode;

    if (percentage < 60) {
        recommendation = `Your score is ${percentage}%. We recommend trying Simple Mode for clearer, step-by-step explanations.`;
        recommendedMode = 'simple';
        document.getElementById('resultsIcon').textContent = '📚';
    } else if (percentage >= 80) {
        if (selectedMode !== 'advanced') {
            recommendation = `Excellent work with ${percentage}%! You're ready for Advanced Mode to explore deeper concepts.`;
            recommendedMode = 'advanced';
            document.getElementById('resultsIcon').textContent = '🎉';
        } else {
            recommendation = `Outstanding performance with ${percentage}%! Keep up the excellent work in Advanced Mode!`;
            document.getElementById('resultsIcon').textContent = '🏆';
        }
    } else {
        recommendation = `Good job with ${percentage}%! Standard Mode is working well for you. Keep practicing!`;
        document.getElementById('resultsIcon').textContent = '✅';
    }

    document.getElementById('resultsMessage').textContent = recommendation;

    // Save progress to backend
    try {
        await API.updateProgress(currentMaterial._id, percentage, selectedMode);
    } catch (err) {
        console.error('Error saving progress:', err);
    }

    // Show recommendation if mode should change
    if (recommendedMode !== selectedMode) {
        showRecommendation(recommendedMode, percentage);
    }
}

// Show Recommendation
function showRecommendation(recommendedMode, percentage) {
    const modeName = recommendedMode.charAt(0).toUpperCase() + recommendedMode.slice(1);
    const recommendationBox = document.getElementById('recommendationBox');
    const recommendationText = document.getElementById('recommendationText');

    // Store recommended mode for accept action
    recommendationBox.dataset.recommendedMode = recommendedMode;

    let message = '';
    if (recommendedMode === 'simple') {
        message = `Based on your ${percentage}% score, we recommend switching to Simple Mode for clearer, easier explanations. This will help you build a stronger foundation.`;
    } else if (recommendedMode === 'advanced') {
        message = `Great work! With ${percentage}%, you're ready for Advanced Mode. Challenge yourself with deeper concepts and real-world applications.`;
    }

    recommendationText.textContent = message;
    recommendationBox.style.display = 'block';

    recommendationBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Accept Recommendation
function acceptRecommendation() {
    const recommendedMode = document.getElementById('recommendationBox').dataset.recommendedMode;
    if (recommendedMode) {
        selectMode(recommendedMode);
        dismissRecommendation();
        alert(`Switched to ${recommendedMode.charAt(0).toUpperCase() + recommendedMode.slice(1)} Mode!`);
    }
}

// Dismiss Recommendation
function dismissRecommendation() {
    document.getElementById('recommendationBox').style.display = 'none';
}

// Close Quiz
function closeQuiz() {
    document.getElementById('quizView').style.display = 'none';
    document.getElementById('contentView').style.display = 'block';

    // Reset quiz
    document.querySelector('.quiz-body').style.display = 'block';
    document.getElementById('quizResults').style.display = 'none';
    currentQuiz = null;
    currentQuestionIndex = 0;
    quizAnswers = [];
}

// Load Student Progress from API
async function loadStudentProgress() {
    try {
        const data = await API.getProgress();
        const progress = data.progress || { completed: 0, avgScore: 0, quizzesTaken: 0, history: [] };
        const mode = data.mode || selectedMode;

        document.getElementById('completedMaterials').textContent = progress.completed || 0;
        document.getElementById('avgScore').textContent = (progress.avgScore || 0) + '%';
        document.getElementById('quizzesTaken').textContent = progress.quizzesTaken || 0;

        const modeName = mode.charAt(0).toUpperCase() + mode.slice(1);
        document.getElementById('currentModeDisplay').textContent = modeName;

        // Load history
        const tbody = document.getElementById('historyTableBody');
        const history = progress.history || [];

        if (history.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="no-data">No learning history yet. Start learning!</td></tr>';
            return;
        }

        tbody.innerHTML = history.map(item => `
            <tr>
                <td>${item.materialId || 'Material'}</td>
                <td><span class="mode-badge mode-${item.mode || 'standard'}">${(item.mode || 'standard').charAt(0).toUpperCase() + (item.mode || 'standard').slice(1)} Mode</span></td>
                <td>${item.score || 0}%</td>
                <td>${item.date ? new Date(item.date).toLocaleDateString() : 'N/A'}</td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error loading progress:', err);
    }
}

// Set initial mode and load data
document.addEventListener('DOMContentLoaded', () => {
    selectMode(selectedMode);
    loadStudentMaterials();
    loadStudentProgress();
});

// Initial load
loadStudentMaterials();
