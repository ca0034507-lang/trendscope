// ========================================
// TrendScope Pro — Main Application Controller
// Toast, Command Palette, Modal, Search, Settings, Sort
// ========================================

class TrendScopeApp {
    constructor() {
        this.currentSource = 'github';
        this.currentFilter = 'all';
        this.currentSort = 'rank';
        this.allItems = [];
        this.filteredItems = [];
        this.projector = null;
        this.refreshTimer = null;
        this.refreshInterval = 5 * 60; // 5 minutes in seconds
        this.refreshProgress = 0;
        this.progressTimer = null;
        this.isLoading = false;
        this.soundEnabled = false;
        this.layout = 'comfortable';

        this.elements = {
            grid: document.getElementById('trendGrid'),
            loading: document.getElementById('loadingState'),
            error: document.getElementById('errorState'),
            empty: document.getElementById('emptyState'),
            tabs: document.querySelectorAll('.tab'),
            pills: document.querySelectorAll('.pill'),
            themePresets: document.querySelectorAll('.theme-btn'),
            layoutOptions: document.querySelectorAll('.layout-btn'),
            refreshBtn: document.getElementById('refreshBtn'),
            projectorToggle: document.getElementById('projectorToggle'),
            settingsBtn: document.getElementById('settingsBtn'),
            sortBtn: document.getElementById('sortBtn'),
            searchBar: document.getElementById('searchBar'),
            progressBar: document.getElementById('refreshProgress'),
            statItems: document.getElementById('statItems'),
            statRefresh: document.getElementById('statRefresh'),
            statMode: document.getElementById('statMode'),
            statusIndicator: document.getElementById('statusIndicator'),
            statusText: document.getElementById('statusText'),
            toastContainer: document.getElementById('toastContainer'),
            commandPalette: document.getElementById('commandPalette'),
            commandInput: document.getElementById('commandInput'),
            commandResults: document.getElementById('commandResults'),
            detailModal: document.getElementById('detailModal'),
            modalBody: document.getElementById('modalBody'),
            modalClose: document.getElementById('modalClose'),
            settingsPanel: document.getElementById('settingsPanel'),
            settingsClose: document.getElementById('settingsClose')
        };

        this.init();
    }

    init() {
        this.loadSettings();
        this.bindEvents();
        this.projector = new ProjectorController(this);
        this.loadData(this.currentSource);
        this.startRefreshTimer();
    }

    // ========================================
    // Toast Notifications
    // ========================================
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = {
            success: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>',
            error: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
            info: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
        };

        toast.innerHTML = `
            ${icons[type] || icons.info}
            <span class="toast-message">${message}</span>
            <button class="toast-close">&times;</button>
        `;

        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.style.animation = 'toastFadeOut 0.3s ease both';
            setTimeout(() => toast.remove(), 300);
        });

        this.elements.toastContainer.appendChild(toast);

        if (duration > 0) {
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.style.animation = 'toastFadeOut 0.3s ease both';
                    setTimeout(() => toast.remove(), 300);
                }
            }, duration);
        }
    }

    // ========================================
    // Sound Effects (subtle UI sounds)
    // ========================================
    playSound(type) {
        if (!this.soundEnabled) return;
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            const sounds = {
                click: { freq: 800, duration: 50, type: 'sine' },
                hover: { freq: 400, duration: 30, type: 'sine' },
                success: { freq: 600, duration: 150, type: 'sine' },
                error: { freq: 200, duration: 200, type: 'sawtooth' }
            };

            const s = sounds[type] || sounds.click;
            oscillator.type = s.type;
            oscillator.frequency.setValueAtTime(s.freq, ctx.currentTime);
            gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + s.duration / 1000);
            oscillator.start(ctx.currentTime);
            oscillator.stop(ctx.currentTime + s.duration / 1000);
        } catch (e) {}
    }

    // ========================================
    // Command Palette
    // ========================================
    openCommandPalette() {
        this.elements.commandPalette.classList.add('open');
        this.elements.commandInput.value = '';
        this.elements.commandInput.focus();
        this.renderCommandResults('');
    }

    closeCommandPalette() {
        this.elements.commandPalette.classList.remove('open');
        this.elements.commandInput.blur();
    }

    renderCommandResults(query) {
        const commands = [
            { id: 'source-github', group: 'Sources', label: 'GitHub', desc: 'Switch to GitHub trending', action: () => this.switchSource('github') },
            { id: 'source-hn', group: 'Sources', label: 'HackerNews', desc: 'Switch to HackerNews', action: () => this.switchSource('hackernews') },
            { id: 'source-ph', group: 'Sources', label: 'Product Hunt', desc: 'Switch to Product Hunt', action: () => this.switchSource('producthunt') },
            { id: 'source-devto', group: 'Sources', label: 'Dev.to', desc: 'Switch to Dev.to', action: () => this.switchSource('devto') },
            { id: 'source-all', group: 'Sources', label: 'All Sources', desc: 'Show all sources combined', action: () => this.switchSource('all') },
            { id: 'theme-cyberpunk', group: 'Theme', label: 'Cyberpunk Theme', desc: 'Neon purple/blue dark theme', action: () => this.setTheme('cyberpunk') },
            { id: 'theme-ocean', group: 'Theme', label: 'Ocean Theme', desc: 'Deep blue aquatic theme', action: () => this.setTheme('ocean') },
            { id: 'theme-sunset', group: 'Theme', label: 'Sunset Theme', desc: 'Warm orange/pink theme', action: () => this.setTheme('sunset') },
            { id: 'theme-midnight', group: 'Theme', label: 'Midnight Theme', desc: 'Clean slate gray theme', action: () => this.setTheme('midnight') },
            { id: 'theme-light', group: 'Theme', label: 'Light Theme', desc: 'Bright light mode', action: () => this.setTheme('light') },
            { id: 'layout-compact', group: 'Layout', label: 'Compact Layout', desc: 'Smaller cards, tighter spacing', action: () => this.setLayout('compact') },
            { id: 'layout-comfortable', group: 'Layout', label: 'Comfortable Layout', desc: 'Default spacing', action: () => this.setLayout('comfortable') },
            { id: 'layout-spacious', group: 'Layout', label: 'Spacious Layout', desc: 'Larger cards, more breathing room', action: () => this.setLayout('spacious') },
            { id: 'action-refresh', group: 'Actions', label: 'Refresh Data', desc: 'Manually refresh all sources', action: () => this.loadData(this.currentSource) },
            { id: 'action-projector', group: 'Actions', label: 'Toggle Projector', desc: 'Enter/exit projector mode', action: () => this.projector.toggle() },
            { id: 'action-fullscreen', group: 'Actions', label: 'Toggle Fullscreen', desc: 'Enter/exit fullscreen', action: () => this.toggleFullscreen() },
            { id: 'action-settings', group: 'Actions', label: 'Open Settings', desc: 'Open the settings panel', action: () => this.openSettings() },
            { id: 'help', group: 'Help', label: 'Keyboard Shortcuts', desc: 'Show all available shortcuts', action: () => this.showToast('Ctrl+K: Command · F: Fullscreen · Space: Pause · ←/→: Switch', 'info', 5000) }
        ];

        const filtered = query.trim() === ''
            ? commands
            : commands.filter(c =>
                c.label.toLowerCase().includes(query.toLowerCase()) ||
                c.desc.toLowerCase().includes(query.toLowerCase()) ||
                c.group.toLowerCase().includes(query.toLowerCase())
            );

        const grouped = filtered.reduce((acc, cmd) => {
            if (!acc[cmd.group]) acc[cmd.group] = [];
            acc[cmd.group].push(cmd);
            return acc;
        }, {});

        let html = '';
        for (const [group, items] of Object.entries(grouped)) {
            html += `<div class="command-group">
                <div class="command-group-title">${group}</div>
                ${items.map((item, i) => `
                    <div class="command-item" data-index="${i}" data-id="${item.id}">
                        <svg class="command-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
                        <div>
                            <div class="command-item-label">${item.label}</div>
                            <div class="command-item-desc">${item.desc}</div>
                        </div>
                    </div>
                `).join('')}
            </div>`;
        }

        this.elements.commandResults.innerHTML = html || '<div class="command-group"><div class="command-group-title">No results</div></div>';

        this.elements.commandResults.querySelectorAll('.command-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = item.dataset.id;
                const cmd = commands.find(c => c.id === id);
                if (cmd) {
                    cmd.action();
                    this.closeCommandPalette();
                }
            });
        });
    }

    // ========================================
    // Detail Modal
    // ========================================
    openModal(item) {
        const sourceInitial = item.source === 'github' ? 'G' :
                             item.source === 'hackernews' ? 'H' :
                             item.source === 'devto' ? 'D' : 'P';

        const metricsHtml = item.metrics.map(m => {
            const cls = m.hot ? 'modal-metric hot' : 'modal-metric';
            return `<span class="${cls}"><span>${m.icon}</span> ${m.value}</span>`;
        }).join('');

        const tagsHtml = item.tags.map(tag => `<span class="tag">${tag}</span>`).join('');

        this.elements.modalBody.innerHTML = `
            <div class="modal-body">
                <div class="modal-header">
                    <div class="modal-icon ${item.source}">${sourceInitial}</div>
                    <div class="modal-title-wrap">
                        <div class="modal-source">${item.source}</div>
                        <div class="modal-title">${item.title}</div>
                    </div>
                </div>
                <div class="modal-description">${item.description}</div>
                <div class="modal-metrics">${metricsHtml}</div>
                <div class="modal-tags">${tagsHtml}</div>
                <div class="modal-actions">
                    <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="modal-btn primary" onclick="event.stopPropagation()">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                        Open Link
                    </a>
                    <button class="modal-btn secondary" id="copyLinkBtn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                        Copy Link
                    </button>
                    <button class="modal-btn secondary" id="copyTitleBtn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>
                        Copy Title
                    </button>
                </div>
            </div>
        `;

        this.elements.detailModal.classList.add('open');
        document.body.style.overflow = 'hidden';

        // Copy link
        this.elements.modalBody.querySelector('#copyLinkBtn').addEventListener('click', () => {
            navigator.clipboard.writeText(item.url).then(() => {
                this.showToast('Link copied to clipboard!', 'success');
            });
        });

        // Copy title
        this.elements.modalBody.querySelector('#copyTitleBtn').addEventListener('click', () => {
            navigator.clipboard.writeText(item.title).then(() => {
                this.showToast('Title copied to clipboard!', 'success');
            });
        });
    }

    closeModal() {
        this.elements.detailModal.classList.remove('open');
        document.body.style.overflow = '';
    }

    // ========================================
    // Settings Panel
    // ========================================
    openSettings() {
        this.elements.settingsPanel.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    closeSettings() {
        this.elements.settingsPanel.classList.remove('open');
        document.body.style.overflow = '';
    }

    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('trendscope-theme', theme);
        this.elements.themePresets.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });
        this.showToast(`Theme set to ${theme}`, 'success');
    }

    setLayout(layout) {
        this.layout = layout;
        document.documentElement.setAttribute('data-layout', layout);
        localStorage.setItem('trendscope-layout', layout);
        this.elements.layoutOptions.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.layout === layout);
        });
        this.showToast(`Layout set to ${layout}`, 'success');
    }

    // ========================================
    // Data Loading & Filtering
    // ========================================
    async loadData(source) {
        if (this.isLoading) return;
        this.isLoading = true;

        this.updateStatus('loading', 'Fetching data...');
        this.elements.grid.style.display = 'none';
        this.elements.error.style.display = 'none';
        this.elements.empty.style.display = 'none';
        this.elements.loading.style.display = 'grid';

        try {
            let items = [];

            if (source === 'all') {
                const [gh, hn, ph, devto] = await Promise.all([
                    SourceManager.fetch('github'),
                    SourceManager.fetch('hackernews'),
                    SourceManager.fetch('producthunt'),
                    SourceManager.fetch('devto')
                ]);
                items = [...gh.slice(0, 3), ...hn.slice(0, 3), ...ph.slice(0, 3), ...devto.slice(0, 3)];
            } else {
                items = await SourceManager.fetch(source);
            }

            this.allItems = items;
            this.applyFilterAndSort();
            this.updateStats();
            this.updateLastUpdated();
            this.resetRefreshTimer();
            this.updateStatus('ready', 'Ready');
            this.showToast('Data refreshed successfully', 'success', 2000);
        } catch (err) {
            console.error('Failed to load data:', err);
            this.elements.loading.style.display = 'none';
            this.elements.error.style.display = 'flex';
            this.elements.grid.style.display = 'none';
            this.updateStatus('error', 'Connection failed');
        } finally {
            this.isLoading = false;
        }
    }

    applyFilterAndSort() {
        let items = [...this.allItems];

        // Filter
        if (this.currentFilter !== 'all') {
            items = items.filter(item => item.filterType === this.currentFilter);
        }

        // Sort
        items.sort((a, b) => {
            if (this.currentSort === 'rank') return a.rank - b.rank;
            if (this.currentSort === 'stars') {
                const aVal = this.getMetricValue(a, 'stars') || this.getMetricValue(a, 'points') || this.getMetricValue(a, 'upvotes') || this.getMetricValue(a, 'reactions') || 0;
                const bVal = this.getMetricValue(b, 'stars') || this.getMetricValue(b, 'points') || this.getMetricValue(b, 'upvotes') || this.getMetricValue(b, 'reactions') || 0;
                return bVal - aVal;
            }
            if (this.currentSort === 'comments') {
                const aVal = this.getMetricValue(a, 'comments') || 0;
                const bVal = this.getMetricValue(b, 'comments') || 0;
                return bVal - aVal;
            }
            return a.rank - b.rank;
        });

        this.filteredItems = items;
        this.render(items);
    }

    getMetricValue(item, label) {
        const m = item.metrics.find(m => m.label === label);
        if (!m) return 0;
        const val = m.value.toString().replace(/[kM]/, '');
        return parseFloat(val) || 0;
    }

    render(items) {
        this.elements.loading.style.display = 'none';
        this.elements.error.style.display = 'none';

        if (items.length === 0) {
            this.elements.empty.style.display = 'flex';
            this.elements.grid.style.display = 'none';
            return;
        }

        this.elements.empty.style.display = 'none';
        this.elements.grid.style.display = 'grid';
        this.elements.grid.innerHTML = '';

        items.forEach(item => {
            const card = this.createCard(item);
            this.elements.grid.appendChild(card);
        });
    }

    createCard(item) {
        const card = document.createElement('div');
        card.className = 'card';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');

        const sourceInitial = item.source === 'github' ? 'G' :
                             item.source === 'hackernews' ? 'H' :
                             item.source === 'devto' ? 'D' : 'P';

        const metricsHtml = item.metrics.map(m => {
            const cls = m.hot ? 'meta-item hot' : 'meta-item';
            return `<span class="${cls}"><span>${m.icon}</span> ${m.value}</span>`;
        }).join('');

        const tagsHtml = item.tags.map(tag => `<span class="tag">${tag}</span>`).join('');

        card.innerHTML = `
            <span class="card-rank">#${item.rank}</span>
            <div class="card-header">
                <div class="card-icon ${item.source}">${sourceInitial}</div>
                <div class="card-title">${this.escapeHtml(item.title)}</div>
            </div>
            <div class="card-description">${this.escapeHtml(item.description)}</div>
            <div class="card-meta">${metricsHtml}</div>
            <div class="card-tags">${tagsHtml}</div>
        `;

        // Click to open modal (not navigate)
        card.addEventListener('click', (e) => {
            if (!e.target.closest('a')) {
                this.openModal(item);
                this.playSound('click');
            }
        });

        // Enter key to open modal
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.openModal(item);
                this.playSound('click');
            }
        });

        // Hover sound
        card.addEventListener('mouseenter', () => this.playSound('hover'));

        return card;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ========================================
    // Source Switching
    // ========================================
    switchSource(source) {
        if (this.currentSource === source && this.elements.grid.children.length > 0) return;
        this.currentSource = source;

        this.elements.tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.source === source);
        });

        this.loadData(source);
    }

    // ========================================
    // Filter Switching
    // ========================================
    setFilter(filter) {
        this.currentFilter = filter;
        this.elements.pills.forEach(pill => {
            pill.classList.toggle('active', pill.dataset.filter === filter);
        });
        this.applyFilterAndSort();
    }

    // ========================================
    // Sort Cycling
    // ========================================
    cycleSort() {
        const sorts = ['rank', 'stars', 'comments'];
        const currentIndex = sorts.indexOf(this.currentSort);
        this.currentSort = sorts[(currentIndex + 1) % sorts.length];
        this.applyFilterAndSort();
        this.showToast(`Sorted by: ${this.currentSort}`, 'info', 2000);
    }

    // ========================================
    // Search
    // ========================================
    performSearch(query) {
        if (!query.trim()) {
            this.applyFilterAndSort();
            return;
        }

        const lower = query.toLowerCase();
        const items = this.allItems.filter(item =>
            item.title.toLowerCase().includes(lower) ||
            item.description.toLowerCase().includes(lower) ||
            item.tags.some(t => t.toLowerCase().includes(lower)) ||
            item.author.toLowerCase().includes(lower)
        );

        this.filteredItems = items;
        this.render(items);
    }

    // ========================================
    // Event Bindings
    // ========================================
    bindEvents() {
        // Source tabs
        this.elements.tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchSource(tab.dataset.source));
        });

        // Filter pills
        this.elements.pills.forEach(pill => {
            pill.addEventListener('click', () => this.setFilter(pill.dataset.filter));
        });

        // Theme presets
        this.elements.themePresets.forEach(btn => {
            btn.addEventListener('click', () => this.setTheme(btn.dataset.theme));
        });

        // Layout options
        this.elements.layoutOptions.forEach(btn => {
            btn.addEventListener('click', () => this.setLayout(btn.dataset.layout));
        });

        // Refresh
        this.elements.refreshBtn.addEventListener('click', () => {
            this.elements.refreshBtn.classList.add('spinning');
            this.loadData(this.currentSource);
            setTimeout(() => this.elements.refreshBtn.classList.remove('spinning'), 800);
        });

        // Projector
        this.elements.projectorToggle.addEventListener('click', () => this.projector.toggle());

        // Settings
        this.elements.settingsBtn.addEventListener('click', () => this.openSettings());
        this.elements.settingsClose.addEventListener('click', () => this.closeSettings());
        document.getElementById('settingsPanel').querySelector('.settings-backdrop').addEventListener('click', () => this.closeSettings());

        // Modal
        this.elements.modalClose.addEventListener('click', () => this.closeModal());
        this.elements.detailModal.querySelector('.modal-backdrop').addEventListener('click', () => this.closeModal());

        // Sort
        this.elements.sortBtn.addEventListener('click', () => this.cycleSort());

        // Search bar click
        this.elements.searchBar.addEventListener('click', () => this.openCommandPalette());

        // Command Palette
        this.elements.commandInput.addEventListener('input', (e) => this.renderCommandResults(e.target.value));
        this.elements.commandPalette.querySelector('.command-palette-backdrop').addEventListener('click', () => this.closeCommandPalette());

        // Settings toggles
        document.getElementById('toggleParticles').addEventListener('change', (e) => {
            if (window.starfield) window.starfield.toggle(e.target.checked);
        });
        document.getElementById('toggleSound').addEventListener('change', (e) => {
            this.soundEnabled = e.target.checked;
        });
        document.getElementById('toggleAnimations').addEventListener('change', (e) => {
            document.documentElement.style.setProperty('--transition-fast', e.target.checked ? '0.15s ease' : '0s');
            document.documentElement.style.setProperty('--transition-normal', e.target.checked ? '0.3s cubic-bezier(0.4, 0, 0.2, 1)' : '0s');
        });

        // Refresh interval slider
        document.getElementById('refreshInterval').addEventListener('input', (e) => {
            this.refreshInterval = parseInt(e.target.value) * 60;
            document.getElementById('refreshValue').textContent = `${e.target.value} minutes`;
            this.resetRefreshTimer();
        });

        // Retry button
        document.getElementById('retryBtn').addEventListener('click', () => this.loadData(this.currentSource));

        // Keyboard
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
    }

    handleKeydown(e) {
        // Command palette
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            this.openCommandPalette();
            return;
        }

        // Close command palette
        if (e.key === 'Escape') {
            if (this.elements.commandPalette.classList.contains('open')) {
                this.closeCommandPalette();
                return;
            }
            if (this.elements.detailModal.classList.contains('open')) {
                this.closeModal();
                return;
            }
            if (this.elements.settingsPanel.classList.contains('open')) {
                this.closeSettings();
                return;
            }
        }

        // Projector controls
        if (e.key === ' ' && this.projector.isActive) {
            e.preventDefault();
            this.projector.togglePause();
        }
        if (e.key === 'ArrowRight' && this.projector.isActive) {
            this.projector.nextSource();
        }
        if (e.key === 'ArrowLeft' && this.projector.isActive) {
            this.projector.prevSource();
        }

        // Fullscreen
        if (e.key === 'f' || e.key === 'F') {
            if (!e.ctrlKey && !e.metaKey && !e.altKey) {
                this.toggleFullscreen();
            }
        }
    }

    // ========================================
    // Refresh Timer
    // ========================================
    startRefreshTimer() {
        this.refreshProgress = 0;
        if (this.progressTimer) clearInterval(this.progressTimer);
        this.progressTimer = setInterval(() => {
            this.refreshProgress += 1;
            const pct = (this.refreshProgress / this.refreshInterval) * 100;
            this.elements.progressBar.style.width = pct + '%';
            if (this.refreshProgress >= this.refreshInterval) {
                this.loadData(this.currentSource);
            }
        }, 1000);
    }

    resetRefreshTimer() {
        this.refreshProgress = 0;
        this.elements.progressBar.style.width = '0%';
        if (this.progressTimer) clearInterval(this.progressTimer);
        this.startRefreshTimer();
    }

    // ========================================
    // Stats & Status
    // ========================================
    updateStats() {
        this.elements.statItems.textContent = this.filteredItems.length;
    }

    updateLastUpdated() {
        const now = new Date();
        const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        this.elements.statRefresh.textContent = time;
    }

    updateStatus(state, text) {
        const indicator = this.elements.statusIndicator;
        indicator.className = 'status-indicator';
        if (state === 'loading') indicator.classList.add('loading');
        if (state === 'error') indicator.classList.add('error');
        this.elements.statusText.textContent = text;

        const mode = this.projector?.isActive ? 'Projector' : 'Normal';
        this.elements.statMode.textContent = mode;
    }

    // ========================================
    // Settings Persistence
    // ========================================
    loadSettings() {
        const savedTheme = localStorage.getItem('trendscope-theme') || 'cyberpunk';
        const savedLayout = localStorage.getItem('trendscope-layout') || 'comfortable';
        const savedInterval = localStorage.getItem('trendscope-refresh');
        const savedParticles = localStorage.getItem('trendscope-particles');
        const savedSound = localStorage.getItem('trendscope-sound');
        const savedAnimations = localStorage.getItem('trendscope-animations');

        this.setTheme(savedTheme);
        this.setLayout(savedLayout);

        if (savedInterval) {
            this.refreshInterval = parseInt(savedInterval) * 60;
            document.getElementById('refreshInterval').value = savedInterval;
            document.getElementById('refreshValue').textContent = `${savedInterval} minutes`;
        }

        if (savedParticles !== null) {
            document.getElementById('toggleParticles').checked = savedParticles === 'true';
        }
        if (savedSound !== null) {
            document.getElementById('toggleSound').checked = savedSound === 'true';
            this.soundEnabled = savedSound === 'true';
        }
        if (savedAnimations !== null) {
            document.getElementById('toggleAnimations').checked = savedAnimations === 'true';
        }

        // Save on change
        document.getElementById('refreshInterval').addEventListener('change', (e) => {
            localStorage.setItem('trendscope-refresh', e.target.value);
        });
        document.getElementById('toggleParticles').addEventListener('change', (e) => {
            localStorage.setItem('trendscope-particles', e.target.checked);
        });
        document.getElementById('toggleSound').addEventListener('change', (e) => {
            localStorage.setItem('trendscope-sound', e.target.checked);
        });
        document.getElementById('toggleAnimations').addEventListener('change', (e) => {
            localStorage.setItem('trendscope-animations', e.target.checked);
        });
    }

    // ========================================
    // Fullscreen
    // ========================================
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
        } else {
            document.exitFullscreen().catch(() => {});
        }
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TrendScopeApp();
});
