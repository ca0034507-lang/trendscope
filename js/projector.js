// ========================================
// TrendScope Pro — Projector Mode Controller
// Enhanced with better transitions and controls
// ========================================

class ProjectorController {
    constructor(app) {
        this.app = app;
        this.isActive = false;
        this.isPaused = false;
        this.currentSourceIndex = 0;
        this.sources = ['github', 'hackernews', 'producthunt', 'devto'];
        this.rotationInterval = 30; // seconds
        this.timer = null;
        this.countdown = this.rotationInterval;
        this.countdownTimer = null;
        this.transitionTimer = null;

        this.elements = {
            overlay: document.getElementById('projectorOverlay'),
            sourceLabel: document.getElementById('projectorSource'),
            timerLabel: document.getElementById('projectorTimer'),
            pauseBtn: document.getElementById('pauseSource'),
            prevBtn: document.getElementById('prevSource'),
            nextBtn: document.getElementById('nextSource')
        };

        this.bindEvents();
    }

    bindEvents() {
        this.elements.pauseBtn.addEventListener('click', () => this.togglePause());
        this.elements.prevBtn.addEventListener('click', () => this.prevSource());
        this.elements.nextBtn.addEventListener('click', () => this.nextSource());
    }

    activate() {
        this.isActive = true;
        document.body.classList.add('projector-mode');
        this.currentSourceIndex = this.sources.indexOf(this.app.currentSource);
        if (this.currentSourceIndex === -1) this.currentSourceIndex = 0;
        this.startRotation();
        this.app.showToast('Projector mode activated', 'info');
    }

    deactivate() {
        this.isActive = false;
        this.isPaused = false;
        document.body.classList.remove('projector-mode');
        this.stopRotation();
        this.app.showToast('Projector mode deactivated', 'info');
    }

    toggle() {
        if (this.isActive) {
            this.deactivate();
        } else {
            this.activate();
        }
    }

    startRotation() {
        this.countdown = this.rotationInterval;
        this.updateOverlay();

        if (this.timer) clearInterval(this.timer);
        if (this.countdownTimer) clearInterval(this.countdownTimer);

        this.timer = setInterval(() => this.nextSource(), this.rotationInterval * 1000);
        this.countdownTimer = setInterval(() => {
            if (!this.isPaused) {
                this.countdown--;
                if (this.countdown < 0) this.countdown = this.rotationInterval;
                this.updateTimerDisplay();
            }
        }, 1000);
    }

    stopRotation() {
        clearInterval(this.timer);
        clearInterval(this.countdownTimer);
        this.timer = null;
        this.countdownTimer = null;
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        this.elements.pauseBtn.textContent = this.isPaused ? '▶' : '⏸';
        this.elements.pauseBtn.title = this.isPaused ? 'Resume' : 'Pause';
        this.updateTimerDisplay();

        if (this.isPaused) {
            this.app.showToast('Rotation paused', 'info');
        } else {
            this.app.showToast('Rotation resumed', 'info');
        }
    }

    nextSource() {
        this.currentSourceIndex = (this.currentSourceIndex + 1) % this.sources.length;
        this.switchToSource(this.sources[this.currentSourceIndex]);
    }

    prevSource() {
        this.currentSourceIndex = (this.currentSourceIndex - 1 + this.sources.length) % this.sources.length;
        this.switchToSource(this.sources[this.currentSourceIndex]);
    }

    switchToSource(source) {
        this.countdown = this.rotationInterval;
        this.app.switchSource(source);
        this.updateOverlay();
    }

    updateOverlay() {
        const sourceNames = {
            github: 'GitHub',
            hackernews: 'HackerNews',
            producthunt: 'Product Hunt',
            devto: 'Dev.to'
        };
        this.elements.sourceLabel.textContent = sourceNames[this.sources[this.currentSourceIndex]] || 'Unknown';
        this.updateTimerDisplay();
    }

    updateTimerDisplay() {
        if (this.isPaused) {
            this.elements.timerLabel.textContent = 'Paused';
        } else {
            this.elements.timerLabel.textContent = `Next in ${this.countdown}s`;
        }
    }
}
