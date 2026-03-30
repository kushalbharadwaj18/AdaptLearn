// Teacher Dashboard JavaScript - Connected to Backend API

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

        if (sectionId === 'materials-section') loadMaterials();
        if (sectionId === 'students-section') loadStudents();
        if (sectionId === 'analytics-section') loadAnalytics();
    });
});

// PDF Upload Handling
const pdfInput = document.getElementById('pdfInput');
const uploadBox = document.getElementById('uploadBox');

uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.style.borderColor = 'var(--primary-color)';
    uploadBox.style.background = 'var(--bg-light)';
});

uploadBox.addEventListener('dragleave', () => {
    uploadBox.style.borderColor = 'var(--border-color)';
    uploadBox.style.background = 'white';
});

uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.style.borderColor = 'var(--border-color)';
    uploadBox.style.background = 'white';

    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type === 'application/pdf') {
        handleFileUpload(files[0]);
    } else {
        alert('Please upload a PDF file');
    }
});

pdfInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileUpload(e.target.files[0]);
    }
});

async function handleFileUpload(file) {
    const titleInput = document.getElementById('materialTitle');
    const subjectInput = document.getElementById('materialSubject');
    const title = titleInput.value.trim() || file.name.replace('.pdf', '');
    const subject = subjectInput.value.trim() || 'General';

    // Show upload status
    document.getElementById('uploadBox').style.display = 'none';
    document.getElementById('uploadStatus').style.display = 'block';

    const progressFill = document.getElementById('progressFill');
    const statusText = document.getElementById('statusText');

    try {
        // Step 1: Upload PDF to server
        statusText.textContent = 'Uploading file to server...';
        await animateProgress(progressFill, 20);

        const formData = new FormData();
        formData.append('pdf', file);
        formData.append('title', title);
        formData.append('subject', subject);

        const uploadResult = await API.uploadMaterial(formData);
        if (!uploadResult.success) throw new Error(uploadResult.message);

        const materialId = uploadResult.material._id;

        // Step 2: Generate explanations (simulated AI)
        statusText.textContent = 'Generating Simple Mode explanation...';
        await animateProgress(progressFill, 40);
        const simpleExplanation = generateSimpleExplanation(title);

        statusText.textContent = 'Generating Standard Mode explanation...';
        await animateProgress(progressFill, 55);
        const standardExplanation = generateStandardExplanation(title);

        statusText.textContent = 'Generating Advanced Mode explanation...';
        await animateProgress(progressFill, 70);
        const advancedExplanation = generateAdvancedExplanation(title);

        // Step 3: Save explanations to server
        statusText.textContent = 'Saving explanations...';
        await animateProgress(progressFill, 80);
        await API.updateExplanations(materialId, {
            simple: simpleExplanation,
            standard: standardExplanation,
            advanced: advancedExplanation
        });

        // Step 4: Generate and save quiz
        statusText.textContent = 'Creating quiz questions...';
        await animateProgress(progressFill, 90);
        const quiz = generateQuiz(title);
        await API.updateQuiz(materialId, quiz);

        await animateProgress(progressFill, 100);

        // Show success
        document.getElementById('uploadStatus').style.display = 'none';
        document.getElementById('uploadSuccess').style.display = 'block';

        // Reset form after 3 seconds
        setTimeout(() => {
            document.getElementById('uploadSuccess').style.display = 'none';
            document.getElementById('uploadBox').style.display = 'block';
            progressFill.style.width = '0%';
            titleInput.value = '';
            subjectInput.value = '';
            pdfInput.value = '';
        }, 3000);

    } catch (err) {
        console.error('Upload error:', err);
        alert('Upload failed: ' + err.message);
        document.getElementById('uploadStatus').style.display = 'none';
        document.getElementById('uploadBox').style.display = 'block';
        progressFill.style.width = '0%';
    }
}

function animateProgress(element, targetWidth) {
    return new Promise(resolve => {
        let currentWidth = parseInt(element.style.width) || 0;
        const interval = setInterval(() => {
            if (currentWidth >= targetWidth) {
                clearInterval(interval);
                resolve();
            } else {
                currentWidth += 2;
                element.style.width = currentWidth + '%';
            }
        }, 50);
    });
}

// --- AI Content Generation (Simulated) ---

function generateSimpleExplanation(topic) {
    return `
        <h3>What is ${topic}?</h3>
        <p>Let me explain ${topic} in the simplest way possible.</p>
        
        <h3>Step 1: Understanding the Basics</h3>
        <p>Think of ${topic} as something you use every day. It's like when you organize your toys in different boxes - each box has a special purpose.</p>
        
        <h3>Step 2: Why is it Important?</h3>
        <p>Learning about ${topic} helps you understand how things work around you. It makes complex ideas easier to understand.</p>
        
        <h3>Simple Example</h3>
        <p>Imagine you have a big puzzle. ${topic} is like the instructions that help you put all the pieces together in the right way.</p>
        
        <h3>Key Points to Remember</h3>
        <ul>
            <li>Keep it simple and take your time</li>
            <li>Practice makes perfect</li>
            <li>Ask questions when you don't understand</li>
            <li>Connect it to things you already know</li>
        </ul>
        
        <h3>Summary</h3>
        <p>Remember: ${topic} is not as hard as it seems. With practice and patience, you'll master it!</p>
    `;
}

function generateStandardExplanation(topic) {
    return `
        <h3>Introduction to ${topic}</h3>
        <p>${topic} is an important concept that helps us understand various aspects of this subject. This explanation will cover the fundamental principles and applications.</p>
        
        <h3>Core Concepts</h3>
        <p>The main idea behind ${topic} involves understanding how different elements interact with each other. These interactions follow specific patterns and rules.</p>
        
        <h3>Key Principles</h3>
        <ul>
            <li><strong>Principle 1:</strong> The foundation concepts that everything else builds upon</li>
            <li><strong>Principle 2:</strong> How different parts relate to each other</li>
            <li><strong>Principle 3:</strong> Practical applications in everyday scenarios</li>
            <li><strong>Principle 4:</strong> Methods for solving related problems</li>
        </ul>
        
        <h3>Practical Example</h3>
        <p>Consider a real-world scenario where ${topic} applies. This helps bridge the gap between theory and practice, making the concept more tangible and easier to remember.</p>
        
        <h3>Common Applications</h3>
        <p>${topic} is widely used in various fields including education, technology, and everyday problem-solving. Understanding these applications helps reinforce the concepts.</p>
        
        <h3>Conclusion</h3>
        <p>Mastering ${topic} requires practice and application. Review these concepts regularly and try to identify examples in your daily life.</p>
    `;
}

function generateAdvancedExplanation(topic) {
    return `
        <h3>Advanced Analysis of ${topic}</h3>
        <p>${topic} represents a complex framework that integrates multiple theoretical and practical dimensions. This advanced exploration delves into the intricate relationships and higher-order implications.</p>
        
        <h3>Theoretical Framework</h3>
        <p>The theoretical underpinnings of ${topic} draw from several established academic disciplines. Understanding these connections provides deeper insight into the fundamental mechanisms at play.</p>
        
        <h3>Complex Interactions</h3>
        <ul>
            <li><strong>Systemic Integration:</strong> How ${topic} operates within larger systems and influences emergent properties</li>
            <li><strong>Interdisciplinary Connections:</strong> Relationships with parallel concepts in other fields</li>
            <li><strong>Advanced Problem-Solving:</strong> Applying ${topic} to complex, multi-variable scenarios</li>
            <li><strong>Cutting-Edge Research:</strong> Current developments and future directions in the field</li>
        </ul>
        
        <h3>Real-World Applications</h3>
        <p>In professional and research contexts, ${topic} serves as a critical tool for innovation and problem-solving. Consider applications in:</p>
        <ul>
            <li>Industrial processes and optimization</li>
            <li>Scientific research and data analysis</li>
            <li>Strategic decision-making and planning</li>
            <li>Technology development and implementation</li>
        </ul>
        
        <h3>Critical Thinking & Analysis</h3>
        <p>Developing expertise in ${topic} requires not just understanding concepts, but critically evaluating their applicability, limitations, and potential for extension to novel situations.</p>
        
        <h3>Synthesis and Innovation</h3>
        <p>True mastery involves synthesizing knowledge from ${topic} with other domains to create novel solutions and advance understanding beyond current boundaries.</p>
    `;
}

function generateQuiz(topic) {
    return [
        {
            question: `What is the main purpose of ${topic}?`,
            options: [
                'To complicate simple concepts',
                'To help understand and solve problems',
                'To make learning difficult',
                'To replace other methods'
            ],
            correctAnswer: 1
        },
        {
            question: `Which of the following is a key principle of ${topic}?`,
            options: [
                'Ignoring fundamental concepts',
                'Understanding core interactions',
                'Avoiding practical applications',
                'Working without a system'
            ],
            correctAnswer: 1
        },
        {
            question: `How does ${topic} apply in real-world scenarios?`,
            options: [
                'It has no practical use',
                'It only exists in textbooks',
                'It helps solve everyday problems',
                'It makes things more complicated'
            ],
            correctAnswer: 2
        },
        {
            question: `What is the best way to master ${topic}?`,
            options: [
                'Memorize without understanding',
                'Practice and apply the concepts',
                'Avoid challenging problems',
                'Study only theories'
            ],
            correctAnswer: 1
        },
        {
            question: `Why is ${topic} important in education?`,
            options: [
                'It makes students fail exams',
                'It builds foundation for advanced learning',
                'It wastes time',
                'It has no educational value'
            ],
            correctAnswer: 1
        }
    ];
}

// --- Dashboard Sections ---

function viewMaterials() {
    document.querySelectorAll('.sidebar a').forEach(a => a.classList.remove('active'));
    document.querySelector('[data-section="materials"]').classList.add('active');

    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById('materials-section').classList.add('active');

    loadMaterials();
}

async function loadMaterials() {
    const grid = document.getElementById('materialsGrid');
    grid.innerHTML = '<p>Loading materials...</p>';

    try {
        const data = await API.getMaterials();
        const materials = data.materials || [];

        if (materials.length === 0) {
            grid.innerHTML = '<p class="no-data">No materials uploaded yet. Upload your first PDF to get started!</p>';
            return;
        }

        grid.innerHTML = materials.map(material => `
            <div class="material-card">
                <div class="material-icon">📄</div>
                <h3>${material.title}</h3>
                <div class="material-meta">
                    <p>Subject: ${material.subject || 'General'}</p>
                    <p>Uploaded: ${new Date(material.uploadDate).toLocaleDateString()}</p>
                    <p>Views: ${material.views || 0}</p>
                </div>
                <div class="material-actions">
                    <button class="btn btn-secondary" onclick="viewMaterialDetails('${material._id}')">View Details</button>
                    <button class="btn btn-primary" onclick="deleteMaterial('${material._id}')">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Error loading materials:', err);
        grid.innerHTML = '<p class="no-data">Error loading materials. Please try again.</p>';
    }
}

async function viewMaterialDetails(id) {
    try {
        const data = await API.getMaterial(id);
        const material = data.material;
        alert(`Material: ${material.title}\nSubject: ${material.subject}\nViews: ${material.views}\n\nSimple, Standard, and Advanced modes are available for students.\nQuiz: ${material.quiz ? material.quiz.length : 0} questions generated.`);
    } catch (err) {
        alert('Error loading material details: ' + err.message);
    }
}

async function deleteMaterial(id) {
    if (confirm('Are you sure you want to delete this material?')) {
        try {
            await API.deleteMaterial(id);
            loadMaterials();
        } catch (err) {
            alert('Error deleting material: ' + err.message);
        }
    }
}

async function loadStudents() {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = '<tr><td colspan="5">Loading students...</td></tr>';

    try {
        const data = await API.getStudents();
        const students = data.students || [];

        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="no-data">No students registered yet.</td></tr>';
            return;
        }

        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.name}</td>
                <td><span class="mode-badge mode-${student.mode || 'standard'}">${(student.mode || 'standard').charAt(0).toUpperCase() + (student.mode || 'standard').slice(1)} Mode</span></td>
                <td>${student.progress ? student.progress.completed : 0}</td>
                <td>${student.progress ? student.progress.avgScore : 0}%</td>
                <td>${student.lastActive ? new Date(student.lastActive).toLocaleDateString() : 'N/A'}</td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error loading students:', err);
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">Error loading students.</td></tr>';
    }
}

async function loadAnalytics() {
    try {
        const data = await API.getAnalytics();
        const analytics = data.analytics;

        document.getElementById('totalStudents').textContent = analytics.totalStudents || 0;
        document.getElementById('totalMaterials').textContent = analytics.totalMaterials || 0;
        document.getElementById('avgEngagement').textContent = (analytics.totalQuizzes || 0) + ' quizzes';
        document.getElementById('successRate').textContent = (analytics.avgScore || 0) + '%';

        // Update mode distribution bars
        const total = analytics.totalStudents || 1;
        const dist = analytics.modeDistribution || { simple: 0, standard: 0, advanced: 0 };
        const simplePct = Math.round((dist.simple / total) * 100);
        const standardPct = Math.round((dist.standard / total) * 100);
        const advancedPct = Math.round((dist.advanced / total) * 100);

        const distributionChart = document.querySelector('.distribution-chart');
        if (distributionChart) {
            distributionChart.innerHTML = `
                <div class="bar-item">
                    <div class="bar-label">Simple Mode</div>
                    <div class="bar-container">
                        <div class="bar" style="width: ${simplePct || 5}%; background: #ff6b6b;">${simplePct}%</div>
                    </div>
                </div>
                <div class="bar-item">
                    <div class="bar-label">Standard Mode</div>
                    <div class="bar-container">
                        <div class="bar" style="width: ${standardPct || 5}%; background: #4ecdc4;">${standardPct}%</div>
                    </div>
                </div>
                <div class="bar-item">
                    <div class="bar-label">Advanced Mode</div>
                    <div class="bar-container">
                        <div class="bar" style="width: ${advancedPct || 5}%; background: #95e1d3;">${advancedPct}%</div>
                    </div>
                </div>
            `;
        }
    } catch (err) {
        console.error('Error loading analytics:', err);
    }
}

// Initial load
loadMaterials();
loadStudents();
loadAnalytics();
