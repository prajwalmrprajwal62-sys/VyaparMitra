document.addEventListener('DOMContentLoaded', () => {
    initNavbarScroll();
    initMobileNav();
    initTypingAnimation();
    initLanguageSelector();
    initExampleQueries();
    initVoiceInput();
    initFormSubmission();
    initSchemesBrowser();
    initSmoothScrolling();
    initIntersectionObserver();
    initRoadmapTracker();
    initFileVault();
});

/* ==========================================================================
   1. NAVBAR SCROLL EFFECT
   ========================================================================== */
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
}

/* ==========================================================================
   2. MOBILE NAV TOGGLE
   ========================================================================== */
function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const links = document.getElementById('nav-links');
    if (!toggle || !links) return;
    toggle.addEventListener('click', () => {
        links.classList.toggle('active');
        toggle.classList.toggle('active');
    });
}

/* ==========================================================================
   3. TYPING ANIMATION
   ========================================================================== */
function initTypingAnimation() {
    const el = document.getElementById('tagline');
    if (!el) return;
    const text = 'Your AI-powered business advisor. Speak in Kannada or type your problem — get matched with the perfect scheme from 50 real government programs, complete with official links and step-by-step action plans.';
    let i = 0;
    el.textContent = '';
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    cursor.textContent = '|';
    el.appendChild(cursor);
    function type() {
        if (i < text.length) {
            el.insertBefore(document.createTextNode(text.charAt(i)), cursor);
            i++;
            setTimeout(type, 30);
        }
    }
    setTimeout(type, 500);
}

/* ==========================================================================
   4. LANGUAGE SELECTOR
   ========================================================================== */
let selectedLang = 'en';
function initLanguageSelector() {
    const pills = document.querySelectorAll('.lang-pill');
    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            selectedLang = pill.getAttribute('data-lang');
        });
    });
}

/* ==========================================================================
   5. EXAMPLE QUERIES
   ========================================================================== */
function initExampleQueries() {
    const examples = document.querySelectorAll('.example-query');
    const textarea = document.getElementById('user-query');
    examples.forEach(ex => {
        ex.addEventListener('click', () => {
            if (textarea) {
                textarea.value = ex.getAttribute('data-query');
                textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
                textarea.focus();
            }
        });
    });
}

/* ==========================================================================
   6. VOICE INPUT — Kannada (kn-IN)
   Web Speech API with robust error handling.
   - continuous = true → doesn't stop after a single phrase
   - interimResults = true → shows text as you speak
   - onend auto-restarts if user is still recording
   - onerror handles no-speech gracefully (no crash)
   - Text APPENDS to existing textarea content
   ========================================================================== */
// Language map for Web Speech API
const VOICE_LANG_MAP = {
    'en': { code: 'en-US', label: 'English' },
    'hi': { code: 'hi-IN', label: 'Hindi (हिन्दी)' },
    'kn': { code: 'kn-IN', label: 'Kannada (ಕನ್ನಡ)' }
};

let recognition = null;
let isRecording = false;
let voiceFinalTranscript = '';

function initVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const micBtn = document.getElementById('mic-btn');
    const voiceStatus = document.getElementById('voice-status');
    const textarea = document.getElementById('user-query');

    if (!micBtn) return;

    // Hide mic if browser doesn't support speech recognition
    if (!SpeechRecognition) {
        micBtn.style.display = 'none';
        if (voiceStatus) voiceStatus.textContent = '⚠️ Voice input not supported in this browser. Use Chrome for best results.';
        return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = true;        // Keep listening across pauses
    recognition.interimResults = true;    // Show partial results as user speaks
    recognition.maxAlternatives = 1;

    let preVoiceText = '';  // Text that was already in the textarea before voice started

    // Helper: get the current voice language from the selected pill
    function getVoiceLang() {
        return VOICE_LANG_MAP[selectedLang] || VOICE_LANG_MAP['en'];
    }

    // ---- onstart ----
    recognition.onstart = () => {
        const lang = getVoiceLang();
        if (voiceStatus) {
            voiceStatus.textContent = `🎙️ Listening in ${lang.label}... Speak now`;
            voiceStatus.className = 'voice-status active';
        }
    };

    // ---- onresult ----
    recognition.onresult = (event) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                voiceFinalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }
        // APPEND voice text to whatever was already in the textarea
        if (textarea) {
            textarea.value = preVoiceText + voiceFinalTranscript + interimTranscript;
            textarea.scrollTop = textarea.scrollHeight;
        }
    };

    // ---- onend ----
    // The Web Speech API often stops itself after silence.
    // We auto-restart if the user hasn't manually stopped recording.
    recognition.onend = () => {
        if (isRecording) {
            // Small delay to avoid "already started" errors
            setTimeout(() => {
                if (isRecording) {
                    try {
                        recognition.start();
                    } catch (e) {
                        // Already running or other issue — silently ignore
                    }
                }
            }, 150);
        } else {
            if (voiceStatus) {
                voiceStatus.textContent = '✅ Voice input captured successfully';
                voiceStatus.className = 'voice-status done';
                setTimeout(() => {
                    voiceStatus.textContent = '';
                    voiceStatus.className = 'voice-status';
                }, 3000);
            }
        }
    };

    // ---- onerror ----
    recognition.onerror = (event) => {
        switch (event.error) {
            case 'no-speech':
                // Totally normal — user paused speaking. Don't stop, just continue.
                return;
            case 'aborted':
                // User or system aborted — do nothing
                return;
            case 'audio-capture':
                if (voiceStatus) voiceStatus.textContent = '⚠️ No microphone found. Please connect a microphone.';
                stopVoice();
                return;
            case 'not-allowed':
                if (voiceStatus) voiceStatus.textContent = '⚠️ Microphone access denied. Please allow microphone in browser settings.';
                stopVoice();
                return;
            case 'network':
                if (voiceStatus) voiceStatus.textContent = '⚠️ Network error. Speech recognition needs an internet connection.';
                stopVoice();
                return;
            default:
                console.warn('Speech recognition error:', event.error);
                // Don't crash — just continue
                return;
        }
    };

    // ---- Toggle button ----
    micBtn.addEventListener('click', () => {
        if (isRecording) {
            stopVoice();
        } else {
            startVoice();
        }
    });

    function startVoice() {
        isRecording = true;
        voiceFinalTranscript = '';
        preVoiceText = textarea ? textarea.value : '';
        micBtn.classList.add('recording');

        // Set language based on the selected language pill
        const lang = getVoiceLang();
        recognition.lang = lang.code;

        try {
            recognition.start();
        } catch (e) {
            // Might already be started — stop and restart
            try { recognition.stop(); } catch (e2) { /* ignore */ }
            setTimeout(() => {
                try { recognition.start(); } catch (e3) { /* ignore */ }
            }, 250);
        }

        showToast(`🎙️ Listening in ${lang.label}... Speak now!`, 'success');
    }

    function stopVoice() {
        isRecording = false;
        micBtn.classList.remove('recording');
        try { recognition.stop(); } catch (e) { /* ignore */ }

        if (voiceStatus) {
            voiceStatus.textContent = '✅ Voice input captured successfully';
            voiceStatus.className = 'voice-status done';
            setTimeout(() => {
                voiceStatus.textContent = '';
                voiceStatus.className = 'voice-status';
            }, 3000);
        }
        showToast('Voice input stopped', 'success');
    }
}

/* ==========================================================================
   7. FORM SUBMISSION + RAG-STYLE SCHEME MATCHING
   ========================================================================== */
function initFormSubmission() {
    const submitBtn = document.getElementById('submit-btn');
    const textarea = document.getElementById('user-query');
    if (!submitBtn || !textarea) return;

    const btnText = submitBtn.querySelector('.btn-text');
    const loadingDots = submitBtn.querySelector('.loading-dots');

    submitBtn.addEventListener('click', async () => {
        const query = textarea.value.trim();
        if (!query) {
            showToast('Please describe your business problem.', 'error');
            return;
        }

        // Loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        if (btnText) btnText.textContent = 'Analyzing...';
        if (loadingDots) loadingDots.style.display = 'inline-flex';

        try {
            const response = await fetch('/api/advise', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query, language: selectedLang })
            });

            const result = await response.json();

            if (!response.ok || result.error) {
                throw new Error(result.error || result.details || 'Failed to analyze query.');
            }

            renderResults(result);
            showToast('✅ Analysis complete! Scroll down for your report.', 'success');

        } catch (error) {
            showToast(error.message || 'An error occurred during analysis.', 'error');
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            if (btnText) btnText.textContent = 'Get Advice';
            if (loadingDots) loadingDots.style.display = 'none';
        }
    });
}

/* ---------- Render the results with RAG-matched scheme data ---------- */
function renderResults(result) {
    const bottleneckEl = document.getElementById('bottleneck-text');
    const schemeEl = document.getElementById('scheme-text');
    const actionStepsEl = document.getElementById('action-steps');
    const resultsSection = document.getElementById('results');
    const schemeMetaEl = document.getElementById('scheme-meta');
    const matchedDataEl = document.getElementById('matched-scheme-data');
    const detailsCard = document.getElementById('scheme-details-card');

    // 1. Bottleneck
    if (bottleneckEl) bottleneckEl.textContent = result.bottleneck || '';

    // 2. Recommended scheme name
    if (schemeEl) schemeEl.textContent = result.recommended_scheme || '';

    // 3. Action plan steps
    if (actionStepsEl && Array.isArray(result.action_plan)) {
        actionStepsEl.innerHTML = '';
        result.action_plan.forEach((stepText, idx) => {
            const step = document.createElement('div');
            step.className = 'action-step';
            step.innerHTML = `
                <span class="step-num">${idx + 1}</span>
                <span class="step-text">${escapeHtml(stepText)}</span>
            `;
            actionStepsEl.appendChild(step);
        });
    }

    // 4. RAG: Match the recommended scheme against our local 50-scheme database
    const matchedScheme = findMatchingScheme(result.recommended_scheme);

    // 4a. Official portal link button
    if (schemeMetaEl) {
        if (matchedScheme && matchedScheme.link) {
            schemeMetaEl.innerHTML = `
                <a href="${escapeHtml(matchedScheme.link)}" target="_blank" rel="noopener noreferrer" class="scheme-link-btn">
                    🔗 Visit Official Portal
                </a>
            `;
        } else {
            schemeMetaEl.innerHTML = '';
        }
    }

    // 4b. Full scheme details card from dataset
    if (matchedDataEl && detailsCard) {
        if (matchedScheme) {
            detailsCard.style.display = 'block';
            let html = '<div class="matched-scheme-info">';

            html += `
                <div class="matched-row">
                    <span class="matched-label">Scheme Name</span>
                    <span class="matched-value">${escapeHtml(matchedScheme.scheme_name)}</span>
                </div>
                <div class="matched-row">
                    <span class="matched-label">Eligibility</span>
                    <span class="matched-value">${escapeHtml(matchedScheme.eligibility)}</span>
                </div>
                <div class="matched-row">
                    <span class="matched-label">Benefits</span>
                    <span class="matched-value">${escapeHtml(matchedScheme.benefits)}</span>
                </div>
            `;

            if (matchedScheme.link) {
                html += `
                    <div class="matched-row">
                        <span class="matched-label">Official Portal</span>
                        <a href="${escapeHtml(matchedScheme.link)}" target="_blank" rel="noopener noreferrer" class="matched-link">${escapeHtml(matchedScheme.link)}</a>
                    </div>
                `;
            }

            if (matchedScheme.structured_plan && matchedScheme.structured_plan.length > 0) {
                html += `
                    <div class="matched-row">
                        <span class="matched-label">How to Apply — Step by Step</span>
                        <div class="matched-plan">
                            ${matchedScheme.structured_plan.map((s, i) => `
                                <div class="plan-step">
                                    <span class="plan-num">${i + 1}</span>
                                    <span class="plan-text">${escapeHtml(s.replace(/^\d+\.\s*/, ''))}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }

            html += '</div>';
            matchedDataEl.innerHTML = html;
        } else {
            detailsCard.style.display = 'none';
        }
    }

    // 5. Show results section with staggered animation
    if (resultsSection) {
        resultsSection.classList.add('visible');
        const cards = resultsSection.querySelectorAll('.result-card');
        cards.forEach(c => c.classList.remove('animate'));
        void resultsSection.offsetHeight; // force reflow
        cards.forEach((card, i) => {
            card.style.animationDelay = `${i * 0.15}s`;
            card.classList.add('animate');
        });
        setTimeout(() => {
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
    }
}

/* ---------- RAG: Fuzzy match scheme name against the database ---------- */
function findMatchingScheme(schemeName) {
    if (!schemeName || allSchemes.length === 0) return null;
    const name = schemeName.toLowerCase().trim();

    // 1. Exact match
    let match = allSchemes.find(s =>
        s.scheme_name && s.scheme_name.toLowerCase().trim() === name
    );
    if (match) return match;

    // 2. DB name contained in query
    match = allSchemes.find(s =>
        s.scheme_name && name.includes(s.scheme_name.toLowerCase().trim())
    );
    if (match) return match;

    // 3. Query contained in DB name
    match = allSchemes.find(s =>
        s.scheme_name && s.scheme_name.toLowerCase().trim().includes(name)
    );
    if (match) return match;

    // 4. Word-overlap scoring (fuzzy)
    const queryWords = name.split(/[\s\-\(\)]+/).filter(w => w.length > 2);
    let bestMatch = null;
    let bestScore = 0;

    for (const scheme of allSchemes) {
        if (!scheme.scheme_name) continue;
        const schemeWords = scheme.scheme_name.toLowerCase().split(/[\s\-\(\)]+/);
        let score = 0;
        for (const qw of queryWords) {
            if (schemeWords.some(sw => sw.includes(qw) || qw.includes(sw))) {
                score++;
            }
        }
        if (score > bestScore) {
            bestScore = score;
            bestMatch = scheme;
        }
    }

    // Return best fuzzy match if at least 1 word overlaps
    return bestScore >= 1 ? bestMatch : null;
}

/* ==========================================================================
   8. SCHEMES BROWSER
   ========================================================================== */
let allSchemes = [];

async function initSchemesBrowser() {
    try {
        const response = await fetch('/api/schemes');
        if (!response.ok) throw new Error('Failed to fetch schemes');

        allSchemes = await response.json();
        renderSchemes(allSchemes);

        const searchInput = document.getElementById('scheme-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                const filtered = allSchemes.filter(s =>
                    (s.scheme_name && s.scheme_name.toLowerCase().includes(term)) ||
                    (s.eligibility && s.eligibility.toLowerCase().includes(term)) ||
                    (s.benefits && s.benefits.toLowerCase().includes(term))
                );
                renderSchemes(filtered);
            });
        }
    } catch (error) {
        console.error('Error loading schemes:', error);
    }
}

function renderSchemes(schemesToRender) {
    const grid = document.getElementById('schemes-grid');
    const countEl = document.getElementById('schemes-count');
    const noResults = document.querySelector('.no-results');
    if (!grid) return;

    grid.innerHTML = '';

    if (countEl) {
        countEl.textContent = `Showing ${schemesToRender.length} of ${allSchemes.length} schemes`;
    }

    if (schemesToRender.length === 0) {
        if (noResults) noResults.style.display = 'block';
        return;
    }
    if (noResults) noResults.style.display = 'none';

    schemesToRender.forEach((scheme, index) => {
        const card = document.createElement('div');
        card.className = 'scheme-card';
        card.style.animationDelay = `${Math.min(index * 0.04, 0.8)}s`;

        // Structured plan accordion
        let planHtml = '';
        if (scheme.structured_plan && scheme.structured_plan.length > 0) {
            planHtml = `
                <div class="scheme-plan-section">
                    <button class="plan-toggle" type="button" onclick="this.parentElement.classList.toggle('expanded')">
                        📋 Application Steps <span class="toggle-arrow">▸</span>
                    </button>
                    <div class="plan-steps-list">
                        ${scheme.structured_plan.map(step =>
                            `<div class="plan-item">${escapeHtml(step)}</div>`
                        ).join('')}
                    </div>
                </div>
            `;
        }

        // Official portal link
        let linkHtml = '';
        if (scheme.link) {
            linkHtml = `<a href="${escapeHtml(scheme.link)}" target="_blank" rel="noopener noreferrer" class="scheme-portal-link">🔗 Official Portal</a>`;
        }

        card.innerHTML = `
            <h3 class="scheme-name">${escapeHtml(scheme.scheme_name || 'N/A')}</h3>
            <div class="scheme-detail">
                <span class="detail-label">Eligibility</span>
                <p class="detail-value">${escapeHtml(scheme.eligibility || 'N/A')}</p>
            </div>
            <div class="scheme-detail">
                <span class="detail-label">Benefits</span>
                <p class="detail-value">${escapeHtml(scheme.benefits || 'N/A')}</p>
            </div>
            ${planHtml}
            ${linkHtml}
        `;

        grid.appendChild(card);
    });
}

/* ==========================================================================
   9. ROADMAP TRACKER
   ========================================================================== */
const STATUS_CYCLE = ['UPCOMING', 'IN_PROGRESS', 'COMPLETED'];
const STATUS_CONFIG = {
    UPCOMING:    { label: '🔜 Upcoming',    color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
    IN_PROGRESS: { label: '🔄 In Progress', color: '#f7931e', bg: 'rgba(247,147,30,0.15)' },
    COMPLETED:   { label: '✅ Completed',   color: '#14b8a6', bg: 'rgba(20,184,166,0.15)' }
};

let roadmapSteps = [
    { id: 1, title: 'Register on Udyam Portal',   description: 'Get official MSME registration certificate', status: 'UPCOMING' },
    { id: 2, title: 'Prepare Business Plan',       description: 'Create a detailed project report for bank submission', status: 'UPCOMING' },
    { id: 3, title: 'Apply for Government Scheme',  description: 'Submit application through official portal', status: 'UPCOMING' }
];
let nextStepId = 4;

function initRoadmapTracker() {
    const addBtn = document.getElementById('add-step-btn');
    const form = document.getElementById('roadmap-form');
    const saveBtn = document.getElementById('save-step-btn');
    const cancelBtn = document.getElementById('cancel-step-btn');

    if (addBtn && form) {
        addBtn.addEventListener('click', () => {
            form.classList.remove('hidden');
            addBtn.style.display = 'none';
            document.getElementById('step-title-input')?.focus();
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            form.classList.add('hidden');
            if (addBtn) addBtn.style.display = '';
            clearRoadmapForm();
        });
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            const titleInput = document.getElementById('step-title-input');
            const descInput = document.getElementById('step-desc-input');
            const title = titleInput?.value.trim();
            const desc = descInput?.value.trim();

            if (!title) {
                showToast('Please enter a step title.', 'error');
                return;
            }

            roadmapSteps.push({
                id: nextStepId++,
                title,
                description: desc || 'No description provided',
                status: 'UPCOMING'
            });

            clearRoadmapForm();
            form.classList.add('hidden');
            if (addBtn) addBtn.style.display = '';
            renderRoadmap();
            showToast('✅ Step added to roadmap!', 'success');
        });
    }

    renderRoadmap();
}

function clearRoadmapForm() {
    const ti = document.getElementById('step-title-input');
    const di = document.getElementById('step-desc-input');
    if (ti) ti.value = '';
    if (di) di.value = '';
}

// Globally accessible — called from onclick in rendered HTML
function toggleStepStatus(stepId) {
    const step = roadmapSteps.find(s => s.id === stepId);
    if (!step) return;
    const currentIdx = STATUS_CYCLE.indexOf(step.status);
    step.status = STATUS_CYCLE[(currentIdx + 1) % STATUS_CYCLE.length];
    renderRoadmap();
}

function deleteStep(stepId) {
    roadmapSteps = roadmapSteps.filter(s => s.id !== stepId);
    renderRoadmap();
}

function renderRoadmap() {
    const timeline = document.getElementById('roadmap-timeline');
    const empty = document.getElementById('roadmap-empty');
    if (!timeline) return;

    if (roadmapSteps.length === 0) {
        timeline.innerHTML = '';
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';

    timeline.innerHTML = roadmapSteps.map((step, i) => {
        const config = STATUS_CONFIG[step.status];
        return `
            <div class="timeline-item" style="animation-delay: ${i * 0.1}s">
                <div class="timeline-dot" style="background: ${config.color}; box-shadow: 0 0 12px ${config.color}60"></div>
                <div class="timeline-card">
                    <div class="timeline-card-header">
                        <h4 class="timeline-title">${escapeHtml(step.title)}</h4>
                        <button class="timeline-delete" onclick="deleteStep(${step.id})" title="Remove step">✕</button>
                    </div>
                    <p class="timeline-desc">${escapeHtml(step.description)}</p>
                    <div class="timeline-footer">
                        <button class="status-badge" style="background: ${config.bg}; color: ${config.color}; border: 1px solid ${config.color}40" onclick="toggleStepStatus(${step.id})">
                            ${config.label} <span class="status-arrow">→</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/* ==========================================================================
   10. FILE VAULT
   ========================================================================== */
let vaultFiles = [];
let activityLogs = [];

function initFileVault() {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    if (!dropZone || !fileInput) return;

    // Click to browse
    dropZone.addEventListener('click', () => fileInput.click());

    // Drag events
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-active');
    });
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-active');
    });
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-active');
        handleFiles(e.dataTransfer.files);
    });

    // File input
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
        fileInput.value = '';  // Reset so the same file can be re-selected
    });

    renderVaultFiles();
    renderActivityLog();
}

function handleFiles(fileList) {
    for (const file of fileList) {
        const fileObj = {
            id: Date.now() + Math.random(),
            name: file.name,
            size: formatFileSize(file.size),
            type: file.type || 'unknown',
            uploadedAt: new Date()
        };
        vaultFiles.unshift(fileObj);
        activityLogs.unshift({
            id: Date.now() + Math.random(),
            filename: file.name,
            action: 'Uploaded Securely',
            timestamp: 'Just now',
            time: new Date()
        });
    }
    renderVaultFiles();
    renderActivityLog();
    showToast(`📁 ${fileList.length} file(s) uploaded securely!`, 'success');
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getFileIcon(name) {
    const ext = name.split('.').pop().toLowerCase();
    const icons = {
        pdf: '📄', doc: '📝', docx: '📝', xls: '📊', xlsx: '📊',
        jpg: '🖼️', jpeg: '🖼️', png: '🖼️', gif: '🖼️',
        zip: '📦', rar: '📦', csv: '📊', txt: '📃'
    };
    return icons[ext] || '📎';
}

// Globally accessible
function removeVaultFile(fileId) {
    vaultFiles = vaultFiles.filter(f => f.id !== fileId);
    renderVaultFiles();
}

function renderVaultFiles() {
    const container = document.getElementById('vault-files');
    if (!container) return;

    if (vaultFiles.length === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = vaultFiles.map(f => `
        <div class="vault-file-item">
            <span class="file-icon">${getFileIcon(f.name)}</span>
            <div class="file-info">
                <span class="file-name">${escapeHtml(f.name)}</span>
                <span class="file-size">${f.size}</span>
            </div>
            <button class="file-remove" onclick="removeVaultFile(${f.id})" title="Remove">✕</button>
        </div>
    `).join('');
}

function renderActivityLog() {
    const container = document.getElementById('activity-log');
    if (!container) return;

    // Update relative timestamps
    activityLogs.forEach(log => {
        const diff = Date.now() - log.time.getTime();
        if (diff < 60000) log.timestamp = 'Just now';
        else if (diff < 3600000) log.timestamp = `${Math.floor(diff / 60000)}m ago`;
        else log.timestamp = `${Math.floor(diff / 3600000)}h ago`;
    });

    if (activityLogs.length === 0) {
        container.innerHTML = '<div class="activity-empty"><p>No activity yet. Upload a document to get started.</p></div>';
        return;
    }

    container.innerHTML = activityLogs.map((log, i) => `
        <div class="activity-entry" style="animation-delay: ${i * 0.08}s">
            <div class="activity-dot"></div>
            <div class="activity-content">
                <span class="activity-filename">${escapeHtml(log.filename)}</span>
                <span class="activity-action">${log.action}</span>
                <span class="activity-time">${log.timestamp}</span>
            </div>
        </div>
    `).join('');
}

/* ==========================================================================
   11. TOAST NOTIFICATIONS
   ========================================================================== */
function showToast(message, type = 'error') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.className = 'toast-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.onclick = () => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    };

    toast.appendChild(textSpan);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    toast.offsetHeight; // trigger reflow
    toast.classList.add('show');

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

/* ==========================================================================
   12. SMOOTH SCROLLING
   ========================================================================== */
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"], .scroll-indicator, .cta-button').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            let targetId = this.getAttribute('href');
            if (this.classList.contains('scroll-indicator') || this.classList.contains('cta-button')) {
                targetId = '#console';
            }
            if (targetId) {
                const target = document.querySelector(targetId);
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            }
            // Close mobile nav
            document.getElementById('nav-links')?.classList.remove('active');
            document.getElementById('nav-toggle')?.classList.remove('active');
        });
    });
}

/* ==========================================================================
   13. INTERSECTION OBSERVER (scroll animations)
   ========================================================================== */
function initIntersectionObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
}

/* ==========================================================================
   14. UTILITY
   ========================================================================== */
function escapeHtml(unsafe) {
    return (unsafe || '').toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
