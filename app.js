import { 
    auth, 
    db,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    doc,
    setDoc,
    getDoc,
    serverTimestamp
} from './firebase.js'

import { PitchService } from '../pitchService.js'
import { AIService } from './aiService.js'
import { InitData } from '../initData.js'

class PitchCraftApp {
    constructor() {
        this.currentUser = null;
        this.currentLanguage = 'en';
        this.currentTheme = 'light';
        this.currentPitch = null;
        this.init();
    }

    init() {
        this.setupFirebaseAuthListener();
        this.setupEventListeners();
        InitData.initializeIndustries();
    }

    setupFirebaseAuthListener() {
        onAuthStateChanged(auth, async (user) => {
            console.log('Auth state changed:', user ? user.email : 'No user');
            
            if (user) {
                try {
                    const userDoc = await getDoc(doc(db, 'users', user.uid));
                    const userData = userDoc.data();
                    
                    this.currentUser = {
                        id: user.uid,
                        email: user.email,
                        name: userData?.name || user.email
                    };
                    console.log('User data loaded:', this.currentUser);
                } catch (error) {
                    console.error('Error loading user data:', error);
                    this.currentUser = {
                        id: user.uid,
                        email: user.email,
                        name: user.email
                    };
                }
            } else {
                this.currentUser = null;
            }
            
            this.updateAuthUI();
            this.loadPreferences();
            
            if (this.currentUser) {
                this.renderDashboard();
            } else {
                this.renderHomepage();
            }
        });
    }

    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.id === 'themeToggle') this.toggleTheme();
            if (e.target.id === 'languageToggle') this.toggleLanguage();
            if (e.target.id === 'loginBtn') this.showAuthModal('login');
            if (e.target.id === 'registerBtn') this.showAuthModal('register');
            if (e.target.id === 'logoutBtn') this.logout();
        });
    }

    loadPreferences() {
        const savedTheme = localStorage.getItem('pitchcraft_theme');
        const savedLanguage = localStorage.getItem('pitchcraft_language');

        if (savedTheme) {
            this.currentTheme = savedTheme;
            document.documentElement.setAttribute('data-theme', savedTheme);
            this.updateThemeButton();
        }

        if (savedLanguage) {
            this.currentLanguage = savedLanguage;
            this.updateLanguageButton();
        }
    }

    updateAuthUI() {
        const authButtons = document.getElementById('authButtons');
        const userMenu = document.getElementById('userMenu');
        const userName = document.getElementById('userName');

        if (this.currentUser) {
            authButtons.classList.add('hidden');
            userMenu.classList.remove('hidden');
            userName.textContent = this.currentUser.name;
        } else {
            authButtons.classList.remove('hidden');
            userMenu.classList.add('hidden');
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('pitchcraft_theme', this.currentTheme);
        this.updateThemeButton();
    }

    updateThemeButton() {
        const themeBtn = document.getElementById('themeToggle');
        themeBtn.textContent = this.currentTheme === 'light' ? '🌙' : '☀';
    }

    toggleLanguage() {
        this.currentLanguage = this.currentLanguage === 'en' ? 'ur' : 'en';
        localStorage.setItem('pitchcraft_language', this.currentLanguage);
        this.updateLanguageButton();
    }

    updateLanguageButton() {
        const langBtn = document.getElementById('languageToggle');
        langBtn.textContent = this.currentLanguage === 'en' ? 'EN/UR' : 'UR/EN';
    }

    showAuthModal(type) {
        const authHTML = `
            <div class="auth-modal" id="authModal">
                <div class="auth-content card">
                    <button class="close-btn" id="closeAuthModal">&times;</button>
                    <div class="auth-header">
                        <h2>${type === 'login' ? 'Login' : 'Register'}</h2>
                        <p>${type === 'login' ? 'Welcome back to PitchCraft!' : 'Join PitchCraft to create amazing pitches!'}</p>
                    </div>
                    <div class="auth-error" id="authError"></div>
                    <form class="auth-form" id="authForm">
                        ${type === 'register' ? `
                            <div class="form-group">
                                <label class="form-label" for="name">Full Name</label>
                                <input type="text" class="form-input" id="name" required>
                            </div>
                        ` : ''}
                        <div class="form-group">
                            <label class="form-label" for="email">Email</label>
                            <input type="email" class="form-input" id="email" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="password">Password</label>
                            <input type="password" class="form-input" id="password" required minlength="6">
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%;">
                            ${type === 'login' ? 'Login' : 'Register'}
                        </button>
                    </form>
                    <div class="auth-footer">
                        <p>${type === 'login' ? "Don't have an account? " : "Already have an account? "}
                            <a href="#" id="switchAuth">${type === 'login' ? 'Register' : 'Login'}</a>
                        </p>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('authModals').innerHTML = authHTML;
        document.getElementById('authModal').style.display = 'flex';

        document.getElementById('closeAuthModal').addEventListener('click', () => this.hideAuthModal());
        document.getElementById('switchAuth').addEventListener('click', (e) => {
            e.preventDefault();
            this.hideAuthModal();
            this.showAuthModal(type === 'login' ? 'register' : 'login');
        });
        document.getElementById('authForm').addEventListener('submit', (e) => this.handleAuthSubmit(e, type));
    }

    hideAuthModal() {
        const modal = document.getElementById('authModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    async handleAuthSubmit(e, type) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const name = type === 'register' ? document.getElementById('name').value : null;

        const errorDiv = document.getElementById('authError');
        errorDiv.textContent = '';
        errorDiv.classList.remove('show');

        try {
            let userCredential;
            
            if (type === 'register') {
                userCredential = await createUserWithEmailAndPassword(auth, email, password);
                await setDoc(doc(db, 'users', userCredential.user.uid), {
                    name: name,
                    email: email,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
            } else {
                userCredential = await signInWithEmailAndPassword(auth, email, password);
            }

            this.hideAuthModal();
            
        } catch (error) {
            console.error('Authentication error:', error);
            errorDiv.textContent = this.getFirebaseErrorMessage(error);
            errorDiv.classList.add('show');
        }
    }

    getFirebaseErrorMessage(error) {
        const errorMessages = {
            'auth/email-already-in-use': 'This email is already registered.',
            'auth/invalid-email': 'Please enter a valid email address.',
            'auth/weak-password': 'Password should be at least 6 characters.',
            'auth/user-not-found': 'No account found with this email.',
            'auth/wrong-password': 'Incorrect password.',
            'auth/too-many-requests': 'Too many attempts. Please try again later.'
        };
        return errorMessages[error.code] || error.message;
    }

    logout() {
        signOut(auth);
    }

    renderHomepage() {
        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = `
            <div class="container">
                <div class="dashboard-header">
                    <h1>PitchCraft - AI Startup Pitch Generator</h1>
                    <p class="urdu-text">آپ کا AI اسٹارٹ اپ پارٹنر</p>
                    <p>Transform your startup ideas into professional pitches with AI assistance</p>
                    <div class="mt-4">
                        <button class="btn btn-primary" id="getStartedBtn">Get Started</button>
                    </div>
                </div>
                
                <div class="features-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 2rem; margin: 3rem 0;">
                    <div class="card p-4 text-center">
                        <h3>🚀 Generate Names</h3>
                        <p>Creative startup names and taglines</p>
                    </div>
                    <div class="card p-4 text-center">
                        <h3>💡 Perfect Pitches</h3>
                        <p>Professional elevator pitches</p>
                    </div>
                    <div class="card p-4 text-center">
                        <h3>🎯 Target Audience</h3>
                        <p>Define your ideal customers</p>
                    </div>
                    <div class="card p-4 text-center">
                        <h3>🌐 Landing Content</h3>
                        <p>Ready-to-use website copy</p>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('getStartedBtn').addEventListener('click', () => {
            if (this.currentUser) {
                this.renderDashboard();
            } else {
                this.showAuthModal('register');
            }
        });
    }

    renderDashboard() {
        if (!this.currentUser) {
            this.renderHomepage();
            return;
        }

        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = `
            <div class="container">
                <div class="dashboard">
                    <div class="dashboard-header">
                        <h1>Welcome back, ${this.currentUser.name}!</h1>
                        <p>Ready to craft your next amazing pitch?</p>
                    </div>

                    <div class="stats-grid">
                        <div class="stat-card">
                            <span class="stat-number" id="totalPitches">0</span>
                            <span class="stat-label">Total Pitches</span>
                        </div>
                        <div class="stat-card">
                            <span class="stat-number" id="thisWeek">0</span>
                            <span class="stat-label">This Week</span>
                        </div>
                        <div class="stat-card">
                            <span class="stat-number" id="savedPitches">0</span>
                            <span class="stat-label">Saved</span>
                        </div>
                    </div>

                    <div class="actions-grid">
                        <div class="action-card card">
                            <h3>🎯 Create New Pitch</h3>
                            <p>Generate a complete startup pitch from your idea</p>
                            <button class="btn btn-primary" id="createPitchBtn">Start Creating</button>
                        </div>
                        <div class="action-card card">
                            <h3>📚 My Pitches</h3>
                            <p>View and manage your previously generated pitches</p>
                            <button class="btn btn-outline" id="viewPitchesBtn">View All</button>
                        </div>
                    </div>

                    <div id="pitchesContainer">
                        <h2 style="margin-bottom: 1rem;">Recent Pitches</h2>
                        <div id="recentPitches" class="pitches-grid">
                            <!-- Pitches will be loaded here -->
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.loadUserPitches();
        
        document.getElementById('createPitchBtn').addEventListener('click', () => this.renderCreatePitch());
        document.getElementById('viewPitchesBtn').addEventListener('click', () => this.renderAllPitches());
    }
async loadUserPitches() {
    if (!this.currentUser) {
        console.log('No current user, skipping pitch loading');
        return;
    }

    try {
        console.log('Loading pitches for user:', this.currentUser.id);
        const pitches = await PitchService.getUserPitches(this.currentUser.id);
        const recentPitchesContainer = document.getElementById('recentPitches');
        
        console.log('Pitches loaded:', pitches);

        if (!recentPitchesContainer) {
            console.error('recentPitches container not found');
            return;
        }
        
        if (pitches.length === 0) {
            recentPitchesContainer.innerHTML = `
                <div class="empty-state">
                    <h3>No pitches yet</h3>
                    <p>Create your first pitch to get started!</p>
                    <button class="btn btn-primary mt-4" id="createFirstPitch">Create First Pitch</button>
                </div>
            `;
            document.getElementById('createFirstPitch')?.addEventListener('click', () => this.renderCreatePitch());
        } else {
            recentPitchesContainer.innerHTML = pitches
                .slice(0, 3)
                .map(pitch => this.renderPitchCard(pitch))
                .join('');
        }

        // Update stats
        const totalPitchesEl = document.getElementById('totalPitches');
        const savedPitchesEl = document.getElementById('savedPitches');
        const thisWeekEl = document.getElementById('thisWeek');
        
        if (totalPitchesEl) totalPitchesEl.textContent = pitches.length;
        if (savedPitchesEl) savedPitchesEl.textContent = pitches.length;
        
        const thisWeekCount = pitches.filter(pitch => {
            try {
                let pitchDate;
                if (pitch.createdAt && pitch.createdAt.toDate) {
                    pitchDate = pitch.createdAt.toDate();
                } else if (pitch.createdAt) {
                    pitchDate = new Date(pitch.createdAt);
                } else {
                    pitchDate = new Date();
                }
                const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                return pitchDate > weekAgo;
            } catch (error) {
                console.error('Error processing pitch date:', error);
                return false;
            }
        }).length;
        
        if (thisWeekEl) thisWeekEl.textContent = thisWeekCount;
        
    } catch (error) {
        console.error('Error loading pitches:', error);
        const recentPitchesContainer = document.getElementById('recentPitches');
        if (recentPitchesContainer) {
            recentPitchesContainer.innerHTML = `
                <div class="empty-state">
                    <h3>Error loading pitches</h3>
                    <p>Please try refreshing the page</p>
                    <button class="btn btn-primary mt-4" onclick="location.reload()">Refresh Page</button>
                </div>
            `;
        }
    }
}
    // async loadUserPitches() {
    //     if (!this.currentUser) return;

    //     try {
    //         const pitches = await PitchService.getUserPitches(this.currentUser.id);
    //         const recentPitchesContainer = document.getElementById('recentPitches');
            
    //         if (pitches.length === 0) {
    //             recentPitchesContainer.innerHTML = `
    //                 <div class="empty-state">
    //                     <h3>No pitches yet</h3>
    //                     <p>Create your first pitch to get started!</p>
    //                     <button class="btn btn-primary mt-4" id="createFirstPitch">Create First Pitch</button>
    //                 </div>
    //             `;
    //             document.getElementById('createFirstPitch').addEventListener('click', () => this.renderCreatePitch());
    //         } else {
    //             recentPitchesContainer.innerHTML = pitches
    //                 .slice(0, 3)
    //                 .map(pitch => this.renderPitchCard(pitch))
    //                 .join('');
    //         }

    //         document.getElementById('totalPitches').textContent = pitches.length;
    //         document.getElementById('savedPitches').textContent = pitches.length;
            
    //         const thisWeekCount = pitches.filter(pitch => {
    //             const pitchDate = pitch.createdAt?.toDate ? pitch.createdAt.toDate() : new Date(pitch.createdAt);
    //             const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    //             return pitchDate > weekAgo;
    //         }).length;
    //         document.getElementById('thisWeek').textContent = thisWeekCount;
            
    //     } catch (error) {
    //         console.error('Error loading pitches:', error);
    //         const recentPitchesContainer = document.getElementById('recentPitches');
    //         recentPitchesContainer.innerHTML = `
    //             <div class="empty-state">
    //                 <h3>Error loading pitches</h3>
    //                 <p>Please try refreshing the page</p>
    //             </div>
    //         `;
    //     }
    // }
renderPitchCard(pitch) {
    let pitchDate;
    try {
        if (pitch.createdAt && pitch.createdAt.toDate) {
            pitchDate = pitch.createdAt.toDate();
        } else if (pitch.createdAt) {
            pitchDate = new Date(pitch.createdAt);
        } else {
            pitchDate = new Date();
        }
    } catch (error) {
        console.error('Error parsing pitch date:', error);
        pitchDate = new Date();
    }
    
    return `
        <div class="pitch-card card" data-pitch-id="${pitch.id}">
            <div class="pitch-header">
                <div class="pitch-title">
                    <h3>${pitch.startupName || 'Untitled Pitch'}</h3>
                    <div class="pitch-industry">${pitch.industry || 'General'}</div>
                </div>
                <div class="pitch-actions">
                    <button class="pitch-action-btn" onclick="app.viewPitch('${pitch.id}')" title="View">👁</button>
                    <button class="pitch-action-btn" onclick="app.deletePitch('${pitch.id}')" title="Delete">🗑</button>
                </div>
            </div>
            <div class="pitch-content">
                <div class="pitch-tagline">"${pitch.tagline || 'No tagline'}"</div>
                <p>${(pitch.pitch || 'No pitch content available').substring(0, 150)}...</p>
            </div>
            <div class="pitch-meta">
                <span>${pitchDate.toLocaleDateString()}</span>
                <span>${pitch.tone || 'professional'} tone</span>
            </div>
        </div>
    `;
}
    // renderPitchCard(pitch) {
    //     const pitchDate = pitch.createdAt?.toDate ? pitch.createdAt.toDate() : new Date(pitch.createdAt);
        
    //     return `
    //         <div class="pitch-card card" data-pitch-id="${pitch.id}">
    //             <div class="pitch-header">
    //                 <div class="pitch-title">
    //                     <h3>${pitch.startupName}</h3>
    //                     <div class="pitch-industry">${pitch.industry}</div>
    //                 </div>
    //                 <div class="pitch-actions">
    //                     <button class="pitch-action-btn" onclick="app.viewPitch('${pitch.id}')" title="View">👁</button>
    //                     <button class="pitch-action-btn" onclick="app.deletePitch('${pitch.id}')" title="Delete">🗑</button>
    //                 </div>
    //             </div>
    //             <div class="pitch-content">
    //                 <div class="pitch-tagline">"${pitch.tagline}"</div>
    //                 <p>${pitch.pitch.substring(0, 150)}...</p>
    //             </div>
    //             <div class="pitch-meta">
    //                 <span>${pitchDate.toLocaleDateString()}</span>
    //                 <span>${pitch.tone} tone</span>
    //             </div>
    //         </div>
    //     `;
    // }

    renderCreatePitch() {
        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = `
            <div class="container">
                <div class="create-pitch-form">
                    <div class="dashboard-header">
                        <h1>Create New Pitch</h1>
                        <p>Describe your startup idea and let AI work its magic</p>
                    </div>

                    <form id="pitchForm" class="card p-4">
                        <div class="form-group">
                            <label class="form-label" for="industry">Industry</label>
                            <select class="form-select" id="industry" required>
                                <option value="">Select Industry</option>
                                <option value="technology">Technology</option>
                                <option value="healthcare">Healthcare</option>
                                <option value="education">Education</option>
                                <option value="finance">Finance</option>
                                <option value="ecommerce">E-commerce</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="ideaDescription">Your Startup Idea</label>
                            <textarea class="form-textarea" id="ideaDescription" placeholder="Describe your startup idea in detail..." required></textarea>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Tone</label>
                            <div class="tone-selector">
                                <label class="tone-option selected">
                                    <input type="radio" name="tone" value="professional" checked>
                                    Professional
                                </label>
                                <label class="tone-option">
                                    <input type="radio" name="tone" value="casual">
                                    Casual
                                </label>
                                <label class="tone-option">
                                    <input type="radio" name="tone" value="enthusiastic">
                                    Enthusiastic
                                </label>
                            </div>
                        </div>

                        <div class="form-group">
                            <button type="submit" class="btn btn-primary" style="width: 100%;" id="generatePitchBtn">
                                Generate Pitch
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.querySelectorAll('.tone-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.tone-option').forEach(opt => opt.classList.remove('selected'));
                option.classList.add('selected');
                option.querySelector('input').checked = true;
            });
        });

        document.getElementById('pitchForm').addEventListener('submit', (e) => this.handlePitchGeneration(e));
    }

    async handlePitchGeneration(e) {
        e.preventDefault();
        
        const formData = {
            industry: document.getElementById('industry').value,
            ideaDescription: document.getElementById('ideaDescription').value,
            tone: document.querySelector('input[name="tone"]:checked').value
        };

        if (!formData.ideaDescription.trim()) {
            alert('Please describe your startup idea');
            return;
        }

        const generateBtn = document.getElementById('generatePitchBtn');
        const originalText = generateBtn.innerHTML;
        
        generateBtn.innerHTML = '<span class="loading"></span> AI is crafting your pitch...';
        generateBtn.disabled = true;

        try {
            const pitch = await AIService.generatePitch(formData);
            this.renderGeneratedPitch(pitch);
            
        } catch (error) {
            console.error('Pitch generation error:', error);
            alert('Error generating pitch: ' + error.message);
            generateBtn.innerHTML = originalText;
            generateBtn.disabled = false;
        }
    }
renderGeneratedPitch(pitch) {
    const mainContent = document.getElementById('mainContent');
    mainContent.innerHTML = `
        <div class="container">
            <div class="generated-pitch">
                <div class="dashboard-header">
                    <h1>Your Generated Pitch</h1>
                    <p>Review and customize your AI-generated pitch</p>
                </div>

                <div class="pitch-section">
                    <h3>🚀 Startup Name</h3>
                    <div class="editable-content" contenteditable="true">${pitch.startupName}</div>
                </div>

                <div class="pitch-section">
                    <h3>💫 Tagline</h3>
                    <div class="editable-content" contenteditable="true">${pitch.tagline}</div>
                </div>

                <div class="pitch-section">
                    <h3>🎯 Elevator Pitch</h3>
                    <div class="editable-content" contenteditable="true">${pitch.pitch}</div>
                </div>

                <div class="pitch-section">
                    <h3>❗ Problem Statement</h3>
                    <div class="editable-content" contenteditable="true">${pitch.problem}</div>
                </div>

                <div class="pitch-section">
                    <h3>💡 Solution</h3>
                    <div class="editable-content" contenteditable="true">${pitch.solution}</div>
                </div>

                <div class="pitch-section">
                    <h3>👥 Target Audience</h3>
                    <div class="editable-content" contenteditable="true">${pitch.targetAudience}</div>
                </div>

                <div class="pitch-section">
                    <h3>🌐 Landing Page Copy</h3>
                    <div class="editable-content landing-copy" contenteditable="true" style="white-space: pre-line;">${pitch.landingCopy}</div>
                </div>

                <div class="actions-bar">
                    <button class="btn btn-outline" id="regenerateBtn">🔄 Regenerate</button>
                    <button class="btn btn-warning" id="savePitchBtn">💾 Save Pitch</button>
                    <button class="btn btn-primary" id="exportPitchBtn">📤 Export</button>
                </div>
            </div>
        </div>
    `;

    this.currentPitch = pitch;

    document.getElementById('regenerateBtn').addEventListener('click', () => this.regeneratePitch());
    document.getElementById('savePitchBtn').addEventListener('click', () => this.savePitch());
    document.getElementById('exportPitchBtn').addEventListener('click', () => this.exportPitch());
}
    // renderGeneratedPitch(pitch) {
    //     const mainContent = document.getElementById('mainContent');
    //     mainContent.innerHTML = `
    //         <div class="container">
    //             <div class="generated-pitch">
    //                 <div class="dashboard-header">
    //                     <h1>Your Generated Pitch</h1>
    //                     <p>Review and customize your AI-generated pitch</p>
    //                 </div>

    //                 <div class="pitch-section">
    //                     <h3>🚀 Startup Name</h3>
    //                     <div class="editable-content" contenteditable="true">${pitch.startupName}</div>
    //                 </div>

    //                 <div class="pitch-section">
    //                     <h3>💫 Tagline</h3>
    //                     <div class="editable-content" contenteditable="true">${pitch.tagline}</div>
    //                 </div>

    //                 <div class="pitch-section">
    //                     <h3>🎯 Elevator Pitch</h3>
    //                     <div class="editable-content" contenteditable="true">${pitch.pitch}</div>
    //                 </div>

    //                 <div class="pitch-section">
    //                     <h3>❗ Problem Statement</h3>
    //                     <div class="editable-content" contenteditable="true">${pitch.problem}</div>
    //                 </div>

    //                 <div class="pitch-section">
    //                     <h3>💡 Solution</h3>
    //                     <div class="editable-content" contenteditable="true">${pitch.solution}</div>
    //                 </div>

    //                 <div class="pitch-section">
    //                     <h3>👥 Target Audience</h3>
    //                     <div class="editable-content" contenteditable="true">${pitch.targetAudience}</div>
    //                 </div>

    //                 <div class="pitch-section">
    //                     <h3>🌐 Landing Page Copy</h3>
    //                     <div class="editable-content" contenteditable="true">${pitch.landingCopy}</div>
    //                 </div>

    //                 <div class="actions-bar">
    //                     <button class="btn btn-outline" id="regenerateBtn">🔄 Regenerate</button>
    //                     <button class="btn btn-warning" id="savePitchBtn">💾 Save Pitch</button>
    //                     <button class="btn btn-primary" id="exportPitchBtn">📤 Export</button>
    //                 </div>
    //             </div>
    //         </div>
    //     `;

    //     this.currentPitch = pitch;

    //     document.getElementById('regenerateBtn').addEventListener('click', () => this.regeneratePitch());
    //     document.getElementById('savePitchBtn').addEventListener('click', () => this.savePitch());
    //     document.getElementById('exportPitchBtn').addEventListener('click', () => this.exportPitch());
    // }

    regeneratePitch() {
        this.renderCreatePitch();
    }
async savePitch() {
    if (!this.currentPitch || !this.currentUser) {
        alert('No pitch data or user not logged in');
        return;
    }

    try {
        const editableContents = document.querySelectorAll('.editable-content');
        const pitchData = {
            userId: this.currentUser.id,
            industry: this.currentPitch.industry,
            ideaDescription: this.currentPitch.ideaDescription,
            tone: this.currentPitch.tone,
            startupName: editableContents[0].textContent || this.currentPitch.startupName,
            tagline: editableContents[1].textContent || this.currentPitch.tagline,
            pitch: editableContents[2].textContent || this.currentPitch.pitch,
            problem: editableContents[3].textContent || this.currentPitch.problem,
            solution: editableContents[4].textContent || this.currentPitch.solution,
            targetAudience: editableContents[5].textContent || this.currentPitch.targetAudience,
            landingCopy: editableContents[6].textContent || this.currentPitch.landingCopy
        };

        console.log('Saving pitch data:', pitchData);
        
        const pitchId = await PitchService.savePitch(pitchData);
        console.log('Pitch saved with ID:', pitchId);
        
        alert('Pitch saved successfully!');
        this.renderDashboard();
        
    } catch (error) {
        console.error('Error saving pitch:', error);
        alert('Error saving pitch: ' + error.message);
    }
}
    // async savePitch() {
    //     if (!this.currentPitch) return;

    //     try {
    //         const editableContents = document.querySelectorAll('.editable-content');
    //         const pitchData = {
    //             userId: this.currentUser.id,
    //             industry: this.currentPitch.industry,
    //             ideaDescription: this.currentPitch.ideaDescription,
    //             tone: this.currentPitch.tone,
    //             startupName: editableContents[0].textContent,
    //             tagline: editableContents[1].textContent,
    //             pitch: editableContents[2].textContent,
    //             problem: editableContents[3].textContent,
    //             solution: editableContents[4].textContent,
    //             targetAudience: editableContents[5].textContent,
    //             landingCopy: editableContents[6].textContent
    //         };

    //         await PitchService.savePitch(pitchData);
    //         alert('Pitch saved successfully!');
    //         this.renderDashboard();
            
    //     } catch (error) {
    //         alert('Error saving pitch: ' + error.message);
    //     }
    // }

    exportPitch() {
        if (!this.currentPitch) return;

        const pitchContent = `
PitchCraft Generated Pitch
==========================

Startup Name: ${this.currentPitch.startupName}
Tagline: ${this.currentPitch.tagline}

Elevator Pitch:
${this.currentPitch.pitch}

Problem Statement:
${this.currentPitch.problem}

Solution:
${this.currentPitch.solution}

Target Audience:
${this.currentPitch.targetAudience}

Landing Page Copy:
${this.currentPitch.landingCopy}

Generated on: ${new Date().toLocaleDateString()}
        `;

        const blob = new Blob([pitchContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.currentPitch.startupName.replace(/\s+/g, '_')}_pitch.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    async viewPitch(pitchId) {
        try {
            const pitch = await PitchService.getPitch(pitchId);
            this.currentPitch = pitch;
            this.renderGeneratedPitch(pitch);
        } catch (error) {
            alert('Error loading pitch: ' + error.message);
        }
    }

    async deletePitch(pitchId) {
        if (confirm('Are you sure you want to delete this pitch?')) {
            try {
                await PitchService.deletePitch(pitchId);
                this.renderDashboard();
            } catch (error) {
                alert('Error deleting pitch: ' + error.message);
            }
        }
    }

    renderAllPitches() {
        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = `
            <div class="container">
                <div class="dashboard-header">
                    <h1>My Pitches</h1>
                    <p>All your generated startup pitches</p>
                </div>
                <div id="allPitchesContainer" class="pitches-grid">
                    <!-- All pitches will be loaded here -->
                </div>
            </div>
        `;

        this.loadAllPitches();
    }

    async loadAllPitches() {
        if (!this.currentUser) return;

        try {
            const pitches = await PitchService.getUserPitches(this.currentUser.id);
            const container = document.getElementById('allPitchesContainer');
            
            if (pitches.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <h3>No pitches yet</h3>
                        <p>Create your first pitch to get started!</p>
                        <button class="btn btn-primary mt-4" onclick="app.renderCreatePitch()">Create First Pitch</button>
                    </div>
                `;
            } else {
                container.innerHTML = pitches.map(pitch => this.renderPitchCard(pitch)).join('');
            }
        } catch (error) {
            console.error('Error loading all pitches:', error);
            const container = document.getElementById('allPitchesContainer');
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Error loading pitches</h3>
                    <p>Please try refreshing the page</p>
                </div>
            `;
        }
    }
}

// Initialize the app
const app = new PitchCraftApp();
window.app = app;










