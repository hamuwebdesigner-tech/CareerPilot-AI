/**
 * CAREERPILOT AI - Core Application Architecture & Engine
 * Single-Page Client-Side Logic with Rule-Based Intelligence
 */

// Global State Store with LocalStorage Persistence
const Store = {
    PROFILE_KEY: 'cp_user_profile',
    RESUME_KEY: 'cp_resume_data',
    JOBS_KEY: 'cp_job_applications',
    ROADMAP_KEY: 'cp_roadmap_progress',
    INTERVIEWS_KEY: 'cp_interview_history',
    THEME_KEY: 'cp_theme_pref',

    // Default Profile
    getProfile() {
        const saved = localStorage.getItem(this.PROFILE_KEY);
        return saved ? JSON.parse(saved) : {
            name: 'Alex Morgan',
            role: 'Frontend Developer',
            education: 'B.S. in Computer Science',
            experience: '2 Years',
            github: 'https://github.com',
            linkedin: 'https://linkedin.com',
            skills: ['HTML', 'CSS', 'JavaScript', 'Git', 'React', 'REST APIs']
        };
    },

    saveProfile(data) {
        localStorage.setItem(this.PROFILE_KEY, JSON.stringify(data));
    },

    // Saved Resume Data
    getResume() {
        return localStorage.getItem(this.RESUME_KEY) || '';
    },

    saveResume(text) {
        localStorage.setItem(this.RESUME_KEY, text);
    },

    // Job Applications Kanban
    getJobs() {
        const saved = localStorage.getItem(this.JOBS_KEY);
        return saved ? JSON.parse(saved) : [
            { id: '1', company: 'Acme Software', title: 'Frontend Developer', location: 'Remote', date: '2026-08-01', status: 'Applied', url: 'https://linkedin.com' },
            { id: '2', company: 'Nexus Tech', title: 'UI Engineer', location: 'New York, NY', date: '2026-08-03', status: 'Interview', url: 'https://linkedin.com' },
            { id: '3', company: 'Global Cloud', title: 'Web Developer', location: 'San Francisco, CA', date: '2026-07-28', status: 'Wishlist', url: 'https://linkedin.com' }
        ];
    },

    saveJobs(jobs) {
        localStorage.setItem(this.JOBS_KEY, JSON.stringify(jobs));
    },

    // Career Roadmap Checkbox Progress
    getRoadmapProgress() {
        const saved = localStorage.getItem(this.ROADMAP_KEY);
        return saved ? JSON.parse(saved) : {};
    },

    saveRoadmapProgress(progress) {
        localStorage.setItem(this.ROADMAP_KEY, JSON.stringify(progress));
    },

    // Interview Score Records
    getInterviews() {
        const saved = localStorage.getItem(this.INTERVIEWS_KEY);
        return saved ? JSON.parse(saved) : [];
    },

    saveInterviewScore(record) {
        const history = this.getInterviews();
        history.push(record);
        localStorage.setItem(this.INTERVIEWS_KEY, JSON.stringify(history));
    }
};

// Application Main Controller
class CareerPilotApp {
    constructor() {
        this.currentView = 'dashboard';
        this.initTheme();
        this.bindEvents();
        this.renderAllViews();
    }

    initTheme() {
        const savedTheme = localStorage.getItem(Store.THEME_KEY) || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem(Store.THEME_KEY, next);
        this.showToast(`Switched to ${next} theme mode`);
    }

    bindEvents() {
        // Navigation Switcher
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = item.getAttribute('data-view');
                this.navigateTo(view);
                this.closeMobileMenu();
            });
        });

        // Theme Toggle
        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());

        // Mobile Sidebar Controls
        document.getElementById('mobile-menu-toggle').addEventListener('click', () => {
            document.getElementById('sidebar').classList.add('open');
        });
        document.getElementById('mobile-menu-close').addEventListener('click', () => this.closeMobileMenu());

        // Global Search
        document.getElementById('global-search').addEventListener('input', (e) => this.handleGlobalSearch(e.target.value));

        // Resume Analyzer Actions
        document.getElementById('btn-analyze-resume').addEventListener('click', () => this.analyzeResume());
        document.getElementById('btn-load-sample-resume').addEventListener('click', () => this.loadSampleResume());

        // Job Match Actions
        document.getElementById('btn-run-job-match').addEventListener('click', () => this.runJobMatch());

        // Interview Coach Actions
        document.getElementById('btn-start-interview').addEventListener('click', () => InterviewCoachModule.startSession());
        document.getElementById('btn-submit-answer').addEventListener('click', () => InterviewCoachModule.submitAnswer());
        document.getElementById('btn-next-question').addEventListener('click', () => InterviewCoachModule.nextQuestion());
        document.getElementById('btn-skip-question').addEventListener('click', () => InterviewCoachModule.nextQuestion());

        // Application Modal & Form
        document.getElementById('btn-open-job-modal').addEventListener('click', () => TrackerModule.openModal());
        document.getElementById('job-modal-close').addEventListener('click', () => TrackerModule.closeModal());
        document.getElementById('job-form').addEventListener('submit', (e) => TrackerModule.saveForm(e));

        // AI Advisor Quick Chips & Chat Input
        document.getElementById('chat-send-btn').addEventListener('click', () => AdvisorModule.sendMessage());
        document.getElementById('chat-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') AdvisorModule.sendMessage();
        });
        document.querySelectorAll('.chip-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const query = btn.getAttribute('data-query');
                document.getElementById('chat-input').value = query;
                AdvisorModule.sendMessage();
            });
        });

        // Profile Form Submit
        document.getElementById('profile-form').addEventListener('submit', (e) => this.saveProfileForm(e));
    }

    closeMobileMenu() {
        document.getElementById('sidebar').classList.remove('open');
    }

    navigateTo(viewId) {
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        const activeNav = document.querySelector(`.nav-item[data-view="${viewId}"]`);
        if (activeNav) activeNav.classList.add('active');

        document.querySelectorAll('.view-pane').forEach(pane => pane.classList.remove('active'));
        const targetPane = document.getElementById(`view-${viewId}`);
        if (targetPane) {
            targetPane.classList.add('active');
            this.currentView = viewId;
            window.scrollTo({ top: 0, behavior: 'smooth' });
            this.renderAllViews(); // Refresh view data state
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    confirmModal(title, body, onConfirm) {
        const overlay = document.getElementById('modal-overlay');
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-body').textContent = body;
        overlay.classList.remove('hidden');

        const confirmBtn = document.getElementById('modal-confirm-btn');
        const cancelBtn = document.getElementById('modal-cancel-btn');

        const cleanup = () => {
            overlay.classList.add('hidden');
            confirmBtn.onclick = null;
            cancelBtn.onclick = null;
        };

        confirmBtn.onclick = () => { cleanup(); onConfirm(); };
        cancelBtn.onclick = cleanup;
    }

    renderAllViews() {
        this.renderProfileSummary();
        this.renderDashboard();
        SkillGapModule.render();
        RoadmapModule.render();
        TrackerModule.render();
        AnalyticsModule.render();
    }

    renderProfileSummary() {
        const profile = Store.getProfile();
        document.getElementById('nav-user-name').textContent = profile.name;
        document.getElementById('nav-user-role').textContent = profile.role;
        document.getElementById('nav-avatar').textContent = profile.name.split(' ').map(n => n[0]).join('');

        // Pre-fill profile settings
        document.getElementById('prof-name').value = profile.name;
        document.getElementById('prof-role').value = profile.role;
        document.getElementById('prof-edu').value = profile.education;
        document.getElementById('prof-exp').value = profile.experience;
        document.getElementById('prof-github').value = profile.github;
        document.getElementById('prof-linkedin').value = profile.linkedin;
        document.getElementById('prof-skills').value = profile.skills.join(', ');
    }

    saveProfileForm(e) {
        e.preventDefault();
        const skillsArray = document.getElementById('prof-skills').value.split(',').map(s => s.trim()).filter(Boolean);
        const data = {
            name: document.getElementById('prof-name').value,
            role: document.getElementById('prof-role').value,
            education: document.getElementById('prof-edu').value,
            experience: document.getElementById('prof-exp').value,
            github: document.getElementById('prof-github').value,
            linkedin: document.getElementById('prof-linkedin').value,
            skills: skillsArray
        };
        Store.saveProfile(data);
        this.renderAllViews();
        this.showToast('Profile updated successfully!', 'success');
    }

    handleGlobalSearch(query) {
        const dropdown = document.getElementById('search-results-dropdown');
        if (!query.trim()) {
            dropdown.classList.add('hidden');
            return;
        }

        const items = [
            { label: 'AI Resume Analyzer', view: 'resume-analyzer', type: 'Tool' },
            { label: 'Job Application Tracker', view: 'tracker', type: 'Tool' },
            { label: 'Frontend Roadmap', view: 'roadmap', type: 'Guide' },
            { label: 'Interview Preparation', view: 'interview-coach', type: 'Practice' },
            { label: 'Skill Gap Matrix', view: 'skill-gap', type: 'Analytics' }
        ].filter(i => i.label.toLowerCase().includes(query.toLowerCase()));

        if (items.length === 0) {
            dropdown.innerHTML = '<div class="search-result-item"><span class="empty-text">No matches found</span></div>';
        } else {
            dropdown.innerHTML = items.map(i => `
                <div class="search-result-item" onclick="app.navigateTo('${i.view}'); document.getElementById('search-results-dropdown').classList.add('hidden');">
                    <span>${i.label}</span>
                    <span class="badge">${i.type}</span>
                </div>
            `).join('');
        }
        dropdown.classList.remove('hidden');
    }

    loadSampleResume() {
        const sample = `ALEX MORGAN
Frontend Engineer | San Francisco, CA

SUMMARY
Passionate Web Developer with 2+ years of experience building responsive SaaS UI components using HTML, CSS, JavaScript, and React. Proven track record of improving site performance and optimizing client-side application state.

SKILLS
Programming: JavaScript (ES6+), HTML5, CSS3, TypeScript
Frameworks & Libraries: React, Redux, Tailwind CSS, REST APIs
Tools: Git, GitHub, Webpack, Chrome DevTools

EXPERIENCE
Frontend Developer | TechCorp Solutions (2024 - Present)
- Developed modern user interface modules for enterprise SaaS dashboard using React and CSS Grid.
- Improved application load performance by 35% through bundle optimization and code splitting.
- Collaborated with cross-functional product design teams to ensure accessible Web Content Accessibility Guidelines (WCAG) compliance.

EDUCATION
B.S. in Computer Science | California State University (2020 - 2024)`;

        document.getElementById('resume-input-text').value = sample;
        this.showToast('Loaded realistic sample resume text');
    }

    // Intelligent Rule-Based Resume Analyzer
    analyzeResume() {
        const text = document.getElementById('resume-input-text').value.trim();
        if (!text) {
            this.showToast('Please paste resume text to analyze', 'danger');
            return;
        }

        Store.saveResume(text);

        let score = 50;
        const strengths = [];
        const weaknesses = [];
        const suggestions = [];

        // Rule Checks
        if (text.length > 600) { score += 10; strengths.push('Sufficient overall detail and content length.'); }
        else { weaknesses.push('Resume content appears brief. Add more descriptive bullet points.'); }

        if (/experience|work|employment/i.test(text)) { score += 10; strengths.push('Clear Experience section header detected.'); }
        else { weaknesses.push('Missing explicit "Experience" or "Work History" section title.'); }

        if (/education|degree|university|college/i.test(text)) { score += 10; strengths.push('Education credentials identified.'); }
        else { suggestions.push('Include an Education section detailing your degree or certifications.'); }

        if (/\d+%/i.test(text) || /\$\d+/i.test(text) || /\d+\+/i.test(text)) {
            score += 10;
            strengths.push('Contains quantifiable achievements (percentages, metrics, numbers).');
        } else {
            weaknesses.push('Lacks quantifiable metrics. Try adding stats like "Improved performance by 20%".');
        }

        const keywords = ['javascript', 'html', 'css', 'git', 'react', 'api', 'project', 'team', 'agile', 'design'];
        const matched = keywords.filter(kw => new RegExp(kw, 'i').test(text));
        
        if (matched.length >= 6) {
            score += 10;
            strengths.push(`Strong keyword coverage (${matched.slice(0, 4).join(', ')}).`);
        } else {
            suggestions.push('Incorporate standard tech keywords: Git, React, REST APIs, CI/CD, Agile.');
        }

        score = Math.min(score, 98);

        // Render Score & UI Updates
        document.getElementById('resume-score-num').textContent = score;
        const offset = 326.7 - (326.7 * score) / 100;
        document.getElementById('resume-circle-fill').style.strokeDashoffset = offset;
        document.getElementById('resume-verdict-title').textContent = score > 80 ? 'Production-Ready Resume' : 'Needs Optimization';
        document.getElementById('resume-verdict-desc').textContent = score > 80 ? 'Great structure and keyword distribution!' : 'Focus on adding action verbs and numerical achievements.';

        document.getElementById('resume-strengths-list').innerHTML = strengths.map(s => `<li>✓ ${s}</li>`).join('');
        document.getElementById('resume-weaknesses-list').innerHTML = weaknesses.length ? weaknesses.map(w => `<li>✕ ${w}</li>`).join('') : '<li>✓ No major structural defects detected.</li>';
        document.getElementById('resume-suggestions-list').innerHTML = suggestions.map(sg => `<li>💡 ${sg}</li>`).join('');

        this.showToast('Resume analysis complete!', 'success');
        this.renderDashboard();
    }

    // Job Match Engine
    runJobMatch() {
        const resumeText = document.getElementById('match-resume-input').value.trim() || Store.getResume() || Store.getProfile().skills.join(' ');
        const jdText = document.getElementById('match-jd-input').value.trim();

        if (!jdText) {
            this.showToast('Please enter a target Job Description', 'danger');
            return;
        }

        const skillPool = ['JavaScript', 'HTML', 'CSS', 'React', 'TypeScript', 'Node.js', 'Git', 'REST APIs', 'GraphQL', 'Tailwind', 'Docker', 'Python', 'SQL'];
        const matched = [];
        const missing = [];

        skillPool.forEach(skill => {
            const regex = new RegExp(`\\b${skill.replace('.', '\\.')}\\b`, 'i');
            const inJD = regex.test(jdText);
            const inResume = regex.test(resumeText);

            if (inJD) {
                if (inResume) matched.push(skill);
                else missing.push(skill);
            }
        });

        const totalJDTech = matched.length + missing.length;
        const matchPercent = totalJDTech > 0 ? Math.round((matched.length / totalJDTech) * 100) : 70;

        document.getElementById('match-percent-display').textContent = `${matchPercent}%`;
        document.getElementById('match-verdict-text').textContent = matchPercent > 75 ? 'High Skill Match - Recommended to Apply!' : 'Moderate Skill Gap Identified - Tailor your bullet points.';

        document.getElementById('match-found-tags').innerHTML = matched.length ? matched.map(s => `<span class="tag success">${s}</span>`).join('') : '<span class="empty-text">No technical overlap found</span>';
        document.getElementById('match-missing-tags').innerHTML = missing.length ? missing.map(s => `<span class="tag danger">${s}</span>`).join('') : '<span class="tag success">No missing core keywords!</span>';

        const recs = [];
        if (missing.length) recs.push(`Incorporate experience regarding missing stack terms: ${missing.join(', ')}.`);
        recs.push('Ensure the exact wording from the job description is referenced in your recent project summaries.');
        
        document.getElementById('match-recommendations-list').innerHTML = recs.map(r => `<li>👉 ${r}</li>`).join('');
        this.showToast('Job match calculation completed!', 'success');
    }

    renderDashboard() {
        const resumeText = Store.getResume();
        const score = resumeText ? (document.getElementById('resume-score-num').textContent || '78') : '65';
        
        document.getElementById('dash-resume-score').textContent = `${score}/100`;
        document.getElementById('dash-resume-bar').style.width = `${score}%`;

        const jobs = Store.getJobs();
        const interviewCount = jobs.filter(j => j.status === 'Interview').length;
        document.getElementById('dash-apps-count').textContent = jobs.length;
        document.getElementById('dash-interviews-count').textContent = interviewCount;

        const roadmapProgress = RoadmapModule.calculateTotalProgress();
        document.getElementById('dash-skills-progress').textContent = `${roadmapProgress}%`;
        document.getElementById('dash-skills-bar').style.width = `${roadmapProgress}%`;

        document.getElementById('dash-match-score').textContent = '82%';
        document.getElementById('dash-match-bar').style.width = '82%';

        // Dynamic Recommended Actions
        const actions = [
            { text: 'Add quantifiable metrics to your resume experience section', view: 'resume-analyzer' },
            { text: 'Practice 3 mock behavioral questions for Frontend roles', view: 'interview-coach' },
            { text: `Complete "${RoadmapModule.getNextIncompleteTask() || 'React Framework'}" in Career Roadmap`, view: 'roadmap' }
        ];

        document.getElementById('dash-actions-list').innerHTML = actions.map(a => `
            <li>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/></svg>
                <span style="flex:1;">${a.text}</span>
                <button class="btn btn-sm btn-secondary" onclick="app.navigateTo('${a.view}')">Go</button>
            </li>
        `).join('');

        this.renderDashboardChart();
    }

    renderDashboardChart() {
        const canvas = document.getElementById('chart-career-progress');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width = canvas.parentElement.clientWidth;
        const height = canvas.height = 200;

        ctx.clearRect(0, 0, width, height);

        // Draw Line Graph
        const data = [30, 42, 55, 68, 74, 88];
        const labels = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
        const stepX = width / (data.length - 1);

        ctx.beginPath();
        ctx.strokeStyle = '#4f46e5';
        ctx.lineWidth = 3;

        data.forEach((val, i) => {
            const x = i * stepX;
            const y = height - (val / 100) * (height - 40) - 20;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Draw Points
        data.forEach((val, i) => {
            const x = i * stepX;
            const y = height - (val / 100) * (height - 40) - 20;
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#a855f7';
            ctx.fill();
            ctx.fillStyle = '#94a3b8';
            ctx.font = '10px sans-serif';
            ctx.fillText(labels[i], x - 10, height - 2);
        });
    }
}

// AI Interview Coach Module
const InterviewCoachModule = {
    questionsBank: {
        'Frontend Developer': [
            { id: 1, text: 'Explain the difference between Virtual DOM and Shadow DOM in web development.', category: 'Technical' },
            { id: 2, text: 'Describe how Event Delegation works in JavaScript and why it improves performance.', category: 'Technical' },
            { id: 3, text: 'Tell me about a time you had to resolve a difficult cross-browser styling issue under a tight deadline.', category: 'Behavioral' }
        ],
        'Backend Developer': [
            { id: 1, text: 'How do horizontal scaling and vertical scaling differ in cloud databases?', category: 'Technical' },
            { id: 2, text: 'Explain RESTful principles vs GraphQL for building scalable APIs.', category: 'Technical' }
        ]
    },
    currentRole: '',
    currentIndex: 0,
    activeQuestions: [],

    startSession() {
        this.currentRole = document.getElementById('interview-role-select').value;
        this.activeQuestions = this.questionsBank[this.currentRole] || this.questionsBank['Frontend Developer'];
        this.currentIndex = 0;

        document.getElementById('interview-idle-state').classList.add('hidden');
        document.getElementById('interview-active-state').classList.remove('hidden');

        this.renderQuestion();
    },

    renderQuestion() {
        const q = this.activeQuestions[this.currentIndex];
        document.getElementById('interview-cat-badge').textContent = q.category;
        document.getElementById('interview-step-counter').textContent = `Question ${this.currentIndex + 1} of ${this.activeQuestions.length}`;
        document.getElementById('interview-question-text').textContent = q.text;
        document.getElementById('interview-answer-input').value = '';
        document.getElementById('interview-eval-box').classList.add('hidden');
    },

    submitAnswer() {
        const answer = document.getElementById('interview-answer-input').value.trim();
        if (!answer) {
            app.showToast('Please type an answer before submitting', 'danger');
            return;
        }

        // Rule-Based Answer Evaluation
        let overall = 60;
        let tech = 65;
        let comm = 70;

        if (answer.length > 100) { overall += 15; comm += 15; }
        if (/for example|instance|specifically|such as/i.test(answer)) { overall += 10; tech += 10; }
        if (/performance|dom|state|scale|component|api|async|promise/i.test(answer)) { tech += 15; }

        overall = Math.min(overall, 95);
        tech = Math.min(tech, 95);
        comm = Math.min(comm, 95);

        document.getElementById('eval-score-overall').textContent = `${overall}/100`;
        document.getElementById('eval-score-tech').textContent = `${tech}/100`;
        document.getElementById('eval-score-comm').textContent = `${comm}/100`;

        const feedback = overall > 80 ? 
            'Excellent structured answer! You clearly demonstrated technical terminology and provided solid contextual depth.' :
            'Good effort. Consider using the STAR method (Situation, Task, Action, Result) to make your response more impactful.';

        document.getElementById('eval-feedback-text').textContent = feedback;
        document.getElementById('interview-eval-box').classList.remove('hidden');

        Store.saveInterviewScore({ role: this.currentRole, score: overall, date: new Date().toISOString() });
    },

    nextQuestion() {
        this.currentIndex++;
        if (this.currentIndex >= this.activeQuestions.length) {
            app.showToast('Interview session completed!', 'success');
            document.getElementById('interview-idle-state').classList.remove('hidden');
            document.getElementById('interview-active-state').classList.add('hidden');
        } else {
            this.renderQuestion();
        }
    }
};

// Skill Gap Analysis Module
const SkillGapModule = {
    render() {
        const profile = Store.getProfile();
        const userSkills = profile.skills.map(s => s.toLowerCase());

        const targetStack = [
            { name: 'HTML & Semantic Structure', level: 95 },
            { name: 'CSS Grid / Flexbox / Responsive', level: 90 },
            { name: 'JavaScript (ES6+ Asynchronous)', level: 82 },
            { name: 'React Component Architecture', level: 70 },
            { name: 'TypeScript & Type Safety', level: 45 },
            { name: 'REST APIs & State Management', level: 78 }
        ];

        const skillsContainer = document.getElementById('skills-progress-list');
        if (skillsContainer) {
            skillsContainer.innerHTML = targetStack.map(s => `
                <div class="skill-item">
                    <div class="skill-info">
                        <span>${s.name}</span>
                        <span>${s.level}%</span>
                    </div>
                    <div class="progress-bar-bg">
                        <div class="progress-bar-fill ${s.level < 60 ? 'bg-warning' : ''}" style="width: ${s.level}%"></div>
                    </div>
                </div>
            `).join('');
        }

        const currentTags = document.getElementById('skill-tags-current');
        const missingTags = document.getElementById('skill-tags-missing');
        if (currentTags && missingTags) {
            currentTags.innerHTML = profile.skills.map(s => `<span class="tag success">✓ ${s}</span>`).join('');
            
            const required = ['React', 'TypeScript', 'Tailwind', 'Next.js', 'Testing (Jest)'];
            const missing = required.filter(r => !userSkills.includes(r.toLowerCase()));
            
            missingTags.innerHTML = missing.map(m => `<span class="tag danger">✕ ${m}</span>`).join('');
        }

        const recsContainer = document.getElementById('skill-recommendations-list');
        if (recsContainer) {
            recsContainer.innerHTML = `
                <li>🚀 Prioritize learning <strong>TypeScript</strong> to increase job match potential for Senior roles.</li>
                <li>🛠️ Build a full-stack CRUD application implementing REST API integration.</li>
            `;
        }
    }
};

// Career Roadmap Module
const RoadmapModule = {
    nodes: [
        { id: 'step1', title: '1. Web Foundations', tasks: ['Master Semantic HTML5', 'CSS Flexbox & Responsive Layouts', 'Build 2 Static Portfolio Sites'] },
        { id: 'step2', title: '2. Modern JavaScript Engine', tasks: ['DOM Manipulation & Events', 'ES6+ Features (Promises, Async/Await)', 'Fetch API & JSON Parsing'] },
        { id: 'step3', title: '3. Version Control & Tooling', tasks: ['Git Commands (Branching, Merging)', 'GitHub Workflows & Pull Requests'] },
        { id: 'step4', title: '4. Frontend Frameworks (React)', tasks: ['JSX & Component Lifecycle', 'Hooks (useState, useEffect)', 'State Management & Router'] },
        { id: 'step5', title: '5. Interview Readiness', tasks: ['Optimize Resume with CareerPilot AI', 'Complete 5 Mock Interviews', 'Apply to 10 Target Jobs'] }
    ],

    render() {
        const container = document.getElementById('roadmap-node-list');
        if (!container) return;

        const progressState = Store.getRoadmapProgress();

        container.innerHTML = this.nodes.map(node => {
            const allTasksDone = node.tasks.every(t => progressState[`${node.id}_${t}`]);
            return `
                <div class="roadmap-node ${allTasksDone ? 'completed' : ''}">
                    <div class="node-status-icon">${allTasksDone ? '✓' : '•'}</div>
                    <div class="node-content">
                        <div class="node-title">${node.title}</div>
                        <div class="node-tasks">
                            ${node.tasks.map(task => {
                                const key = `${node.id}_${task}`;
                                const isChecked = !!progressState[key];
                                return `
                                    <label class="task-checkbox">
                                        <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="RoadmapModule.toggleTask('${key}')">
                                        <span style="${isChecked ? 'text-decoration: line-through; color: var(--text-muted);' : ''}">${task}</span>
                                    </label>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const totalProgress = this.calculateTotalProgress();
        const display = document.getElementById('roadmap-total-percent');
        if (display) display.textContent = `${totalProgress}%`;
    },

    toggleTask(key) {
        const state = Store.getRoadmapProgress();
        state[key] = !state[key];
        Store.saveRoadmapProgress(state);
        this.render();
        app.renderDashboard();
    },

    calculateTotalProgress() {
        const state = Store.getRoadmapProgress();
        let total = 0;
        let checked = 0;

        this.nodes.forEach(n => {
            n.tasks.forEach(t => {
                total++;
                if (state[`${n.id}_${t}`]) checked++;
            });
        });

        return total > 0 ? Math.round((checked / total) * 100) : 0;
    },

    getNextIncompleteTask() {
        const state = Store.getRoadmapProgress();
        for (const n of this.nodes) {
            for (const t of n.tasks) {
                if (!state[`${n.id}_${t}`]) return t;
            }
        }
        return 'All Roadmap Tasks Complete!';
    }
};

// Application Kanban Tracker Module
const TrackerModule = {
    render() {
        const jobs = Store.getJobs();
        const statuses = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

        statuses.forEach(status => {
            const listContainer = document.getElementById(`cards-${status}`);
            const countContainer = document.getElementById(`count-${status}`);
            
            const filtered = jobs.filter(j => j.status === status);
            if (countContainer) countContainer.textContent = filtered.length;

            if (listContainer) {
                if (filtered.length === 0) {
                    listContainer.innerHTML = '<div class="empty-text">No jobs here</div>';
                } else {
                    listContainer.innerHTML = filtered.map(job => `
                        <div class="job-card">
                            <div class="job-card-title">${job.title}</div>
                            <div class="job-card-company">${job.company} • ${job.location || 'Remote'}</div>
                            <div class="job-card-meta">
                                <span>${job.date || 'Recent'}</span>
                                <a href="${job.url || '#'}" target="_blank" style="color:var(--primary)">Link ↗</a>
                            </div>
                            <div class="job-card-actions">
                                <button class="btn btn-sm btn-secondary" onclick="TrackerModule.editJob('${job.id}')">Edit</button>
                                <button class="btn btn-sm btn-danger" onclick="TrackerModule.deleteJob('${job.id}')">✕</button>
                            </div>
                        </div>
                    `).join('');
                }
            }
        });
    },

    openModal(job = null) {
        document.getElementById('job-modal-title').textContent = job ? 'Edit Job Application' : 'Add Job Application';
        document.getElementById('job-id').value = job ? job.id : '';
        document.getElementById('job-company').value = job ? job.company : '';
        document.getElementById('job-title').value = job ? job.title : '';
        document.getElementById('job-location').value = job ? job.location : '';
        document.getElementById('job-date').value = job ? job.date : new Date().toISOString().split('T')[0];
        document.getElementById('job-status').value = job ? job.status : 'Wishlist';
        document.getElementById('job-url').value = job ? job.url : '';

        document.getElementById('job-modal').classList.remove('hidden');
    },

    closeModal() {
        document.getElementById('job-modal').classList.add('hidden');
    },

    saveForm(e) {
        e.preventDefault();
        const jobs = Store.getJobs();
        const id = document.getElementById('job-id').value || Date.now().toString();

        const record = {
            id,
            company: document.getElementById('job-company').value,
            title: document.getElementById('job-title').value,
            location: document.getElementById('job-location').value,
            date: document.getElementById('job-date').value,
            status: document.getElementById('job-status').value,
            url: document.getElementById('job-url').value
        };

        const existingIndex = jobs.findIndex(j => j.id === id);
        if (existingIndex >= 0) jobs[existingIndex] = record;
        else jobs.push(record);

        Store.saveJobs(jobs);
        this.closeModal();
        this.render();
        app.renderDashboard();
        app.showToast('Job application saved!', 'success');
    },

    editJob(id) {
        const jobs = Store.getJobs();
        const target = jobs.find(j => j.id === id);
        if (target) this.openModal(target);
    },

    deleteJob(id) {
        app.confirmModal('Delete Application', 'Are you sure you want to remove this job application?', () => {
            let jobs = Store.getJobs();
            jobs = jobs.filter(j => j.id !== id);
            Store.saveJobs(jobs);
            TrackerModule.render();
            app.renderDashboard();
            app.showToast('Application deleted');
        });
    }
};

// Analytics Engine Module
const AnalyticsModule = {
    render() {
        const jobs = Store.getJobs();
        const total = jobs.length;
        const interviews = jobs.filter(j => j.status === 'Interview' || j.status === 'Offer').length;
        const offers = jobs.filter(j => j.status === 'Offer').length;

        const conversionRate = total > 0 ? Math.round((interviews / total) * 100) : 0;

        document.getElementById('analytics-total-apps').textContent = total;
        document.getElementById('analytics-conversion').textContent = `${conversionRate}%`;
        document.getElementById('analytics-offers').textContent = offers;
        document.getElementById('analytics-interviews-done').textContent = Store.getInterviews().length;

        this.renderPieChart(jobs);
        this.renderBarChart();
    },

    renderPieChart(jobs) {
        const canvas = document.getElementById('chart-status-pie');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width = canvas.parentElement.clientWidth;
        const height = canvas.height = 200;

        const counts = {
            Wishlist: jobs.filter(j => j.status === 'Wishlist').length,
            Applied: jobs.filter(j => j.status === 'Applied').length,
            Interview: jobs.filter(j => j.status === 'Interview').length,
            Offer: jobs.filter(j => j.status === 'Offer').length,
            Rejected: jobs.filter(j => j.status === 'Rejected').length
        };

        const colors = ['#64748b', '#0ea5e9', '#f59e0b', '#10b981', '#ef4444'];
        let startAngle = 0;
        const total = jobs.length || 1;

        ctx.clearRect(0, 0, width, height);

        Object.values(counts).forEach((count, i) => {
            const sliceAngle = (count / total) * 2 * Math.PI;
            ctx.beginPath();
            ctx.arc(width / 2, height / 2, 70, startAngle, startAngle + sliceAngle);
            ctx.lineTo(width / 2, height / 2);
            ctx.fillStyle = colors[i];
            ctx.fill();
            startAngle += sliceAngle;
        });
    },

    renderBarChart() {
        const canvas = document.getElementById('chart-monthly-bar');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width = canvas.parentElement.clientWidth;
        const height = canvas.height = 200;

        ctx.clearRect(0, 0, width, height);
        const data = [4, 8, 12, 6, 15, 9];
        const barWidth = 28;

        data.forEach((val, i) => {
            const x = i * (barWidth + 20) + 30;
            const barHeight = val * 8;
            ctx.fillStyle = '#4f46e5';
            ctx.fillRect(x, height - barHeight - 20, barWidth, barHeight);
        });
    }
};

// Conversational Rule-Based AI Advisor
const AdvisorModule = {
    sendMessage() {
        const input = document.getElementById('chat-input');
        const text = input.value.trim();
        if (!text) return;

        this.appendMessage('user', text);
        input.value = '';

        setTimeout(() => {
            const reply = this.generateResponse(text);
            this.appendMessage('ai', reply);
        }, 500);
    },

    appendMessage(sender, text) {
        const container = document.getElementById('chat-messages-container');
        const bubble = document.createElement('div');
        bubble.className = `chat-bubble ${sender}`;
        bubble.innerHTML = `
            <div class="chat-avatar">${sender === 'user' ? 'ME' : 'AI'}</div>
            <div class="chat-content"><p>${text}</p></div>
        `;
        container.appendChild(bubble);
        container.scrollTop = container.scrollHeight;
    },

    generateResponse(query) {
        const q = query.toLowerCase();
        const profile = Store.getProfile();
        const jobs = Store.getJobs();

        if (q.includes('resume')) {
            return `Based on your profile, your resume currently highlights <strong>${profile.skills.slice(0, 3).join(', ')}</strong>. To increase your score, try adding explicit quantifiable results to your work history.`;
        }
        if (q.includes('skill') || q.includes('learn')) {
            return `For a <strong>${profile.role}</strong>, market data shows high demand for <strong>TypeScript, React, and REST API integration</strong>. I recommend finishing these in your Career Roadmap.`;
        }
        if (q.includes('ready') || q.includes('job')) {
            return `You currently have <strong>${jobs.length} applications tracked</strong> and a roadmap progress of <strong>${RoadmapModule.calculateTotalProgress()}%</strong>. Completing 2 more mock interviews will put you in a prime position to apply!`;
        }
        if (q.includes('interview')) {
            return `Focus on using the <strong>STAR Method</strong> (Situation, Task, Action, Result) for behavioral questions, and practice technical questions under our Interview Coach tab.`;
        }

        return `That is a great career query! Based on your target role as a <strong>${profile.role}</strong>, I advise keeping your Job Application Kanban updated and maintaining a consistent rhythm of 3-5 quality applications per week.`;
    }
};

// Initialize App On DOM Ready
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new CareerPilotApp();
});