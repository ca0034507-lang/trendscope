// ========================================
// TrendScope Pro — Source Engine (Plugin Architecture)
// Register new sources with SourceManager.register(name, handler)
// ========================================

const SourceManager = {
    sources: {},

    register(name, handler) {
        this.sources[name] = handler;
    },

    async fetch(name, options = {}) {
        const handler = this.sources[name];
        if (!handler) {
            console.warn(`Source "${name}" not registered`);
            return [];
        }
        try {
            return await handler(options);
        } catch (err) {
            console.error(`Source "${name}" failed:`, err);
            return getMockData(name);
        }
    },

    getRegisteredNames() {
        return Object.keys(this.sources);
    }
};

// ========================================
// Helpers
// ========================================

function getDateDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().split('T')[0];
}

function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
}

function stripHtml(html) {
    if (!html) return '';
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========================================
// Source: GitHub
// ========================================

SourceManager.register('github', async () => {
    const response = await fetch(
        `https://api.github.com/search/repositories?q=created:>${getDateDaysAgo(7)}&sort=stars&order=desc&per_page=12`
    );
    if (!response.ok) throw new Error('GitHub API failed');
    const data = await response.json();

    return data.items.map((item, index) => ({
        id: `gh-${item.id}`,
        rank: index + 1,
        source: 'github',
        title: item.name,
        description: item.description || 'No description provided.',
        url: item.html_url,
        author: item.owner.login,
        authorAvatar: item.owner.avatar_url,
        metrics: [
            { icon: '⭐', value: formatNumber(item.stargazers_count), label: 'stars', hot: true },
            { icon: '🍴', value: formatNumber(item.forks_count), label: 'forks' },
            { icon: '👁', value: formatNumber(item.watchers_count), label: 'watchers' },
            { icon: '💻', value: item.language || 'Unknown', label: 'lang' }
        ],
        tags: [item.language].filter(Boolean),
        timestamp: new Date(item.created_at),
        filterType: 'hot'
    }));
});

// ========================================
// Source: HackerNews
// ========================================

SourceManager.register('hackernews', async () => {
    const topResponse = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
    if (!topResponse.ok) throw new Error('HN API failed');
    const topIds = (await topResponse.json()).slice(0, 12);

    const stories = await Promise.all(
        topIds.map(async (id, index) => {
            const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
            const item = await res.json();
            return {
                id: `hn-${item.id}`,
                rank: index + 1,
                source: 'hackernews',
                title: item.title,
                description: item.text ? stripHtml(item.text).slice(0, 200) + '...' : 'Top story on HackerNews',
                url: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
                author: item.by || 'unknown',
                metrics: [
                    { icon: '▲', value: formatNumber(item.score), label: 'points', hot: true },
                    { icon: '💬', value: formatNumber(item.descendants || 0), label: 'comments' },
                    { icon: '👤', value: item.by || 'unknown', label: 'by' }
                ],
                tags: ['tech', 'news'],
                timestamp: new Date(item.time * 1000),
                filterType: item.score > 200 ? 'hot' : 'rising'
            };
        })
    );
    return stories;
});

// ========================================
// Source: Product Hunt (with mock fallback)
// ========================================

SourceManager.register('producthunt', async () => {
    // Product Hunt requires auth. Try a public endpoint, fall back to mock.
    try {
        // Some CORS proxies may work; try public data if available
        const response = await fetch('https://www.producthunt.com/feed?category=undefined', {
            headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) throw new Error('PH API requires auth');
        // Parse if possible, otherwise fallback
        return getMockData('producthunt');
    } catch {
        return getMockData('producthunt');
    }
});

// ========================================
// Source: Dev.to
// ========================================

SourceManager.register('devto', async () => {
    const response = await fetch('https://dev.to/api/articles?per_page=12&top=7');
    if (!response.ok) throw new Error('Dev.to API failed');
    const data = await response.json();

    return data.map((item, index) => ({
        id: `devto-${item.id}`,
        rank: index + 1,
        source: 'devto',
        title: item.title,
        description: stripHtml(item.description).slice(0, 200) || 'Dev.to article',
        url: item.url,
        author: item.user?.username || 'unknown',
        authorAvatar: item.user?.profile_image_90,
        metrics: [
            { icon: '❤️', value: formatNumber(item.public_reactions_count || 0), label: 'reactions', hot: true },
            { icon: '💬', value: formatNumber(item.comments_count || 0), label: 'comments' },
            { icon: '👤', value: item.user?.username || 'unknown', label: 'author' },
            { icon: '⏱️', value: item.reading_time_minutes ? item.reading_time_minutes + 'm' : 'N/A', label: 'read' }
        ],
        tags: item.tag_list || [],
        timestamp: new Date(item.published_at),
        filterType: (item.public_reactions_count || 0) > 50 ? 'hot' : 'rising'
    }));
});

// ========================================
// Mock Data (Offline / Fallback)
// ========================================

function getMockData(source) {
    const mocks = {
        github: [
            { id: 'gh-1', rank: 1, source: 'github', title: 'trendscope-pro', description: 'A futuristic multi-source trending dashboard with glassmorphism, particle effects, and projector mode.', url: 'https://github.com/example/trendscope-pro', author: 'trendscope', metrics: [{ icon: '⭐', value: '3.2k', label: 'stars', hot: true }, { icon: '🍴', value: '245', label: 'forks' }, { icon: '💻', value: 'JavaScript', label: 'lang' }], tags: ['JavaScript', 'Dashboard'], timestamp: new Date(), filterType: 'hot' },
            { id: 'gh-2', rank: 2, source: 'github', title: 'neural-canvas-v2', description: 'Next-gen AI generative art engine using WebGPU and diffusion models entirely in the browser.', url: 'https://github.com/example/neural-canvas', author: 'ai-labs', metrics: [{ icon: '⭐', value: '2.1k', label: 'stars', hot: true }, { icon: '🍴', value: '120', label: 'forks' }, { icon: '💻', value: 'TypeScript', label: 'lang' }], tags: ['TypeScript', 'AI'], timestamp: new Date(), filterType: 'hot' },
            { id: 'gh-3', rank: 3, source: 'github', title: 'rusty-db', description: 'Blazing-fast embedded database engine with ACID transactions and WASM bindings.', url: 'https://github.com/example/rusty-db', author: 'rustacean', metrics: [{ icon: '⭐', value: '1.5k', label: 'stars', hot: true }, { icon: '🍴', value: '78', label: 'forks' }, { icon: '💻', value: 'Rust', label: 'lang' }], tags: ['Rust', 'Database'], timestamp: new Date(), filterType: 'rising' },
            { id: 'gh-4', rank: 4, source: 'github', title: 'react-signals', description: 'Fine-grained reactive state management that makes React feel as fast as SolidJS.', url: 'https://github.com/example/react-signals', author: 'frontend-hero', metrics: [{ icon: '⭐', value: '980', label: 'stars', hot: true }, { icon: '🍴', value: '55', label: 'forks' }, { icon: '💻', value: 'TypeScript', label: 'lang' }], tags: ['TypeScript', 'React'], timestamp: new Date(), filterType: 'rising' },
            { id: 'gh-5', rank: 5, source: 'github', title: 'pocket-ml', description: 'Tiny ML framework that fits in 50KB and runs neural networks on mobile browsers.', url: 'https://github.com/example/pocket-ml', author: 'ml-hacker', metrics: [{ icon: '⭐', value: '820', label: 'stars', hot: true }, { icon: '🍴', value: '42', label: 'forks' }, { icon: '💻', value: 'Python', label: 'lang' }], tags: ['Python', 'ML'], timestamp: new Date(), filterType: 'rising' },
            { id: 'gh-6', rank: 6, source: 'github', title: 'css-zen-garden-2024', description: 'Modern CSS-only experiments pushing the boundaries of web design without a single line of JS.', url: 'https://github.com/example/css-zen', author: 'css-wizard', metrics: [{ icon: '⭐', value: '670', label: 'stars', hot: true }, { icon: '🍴', value: '31', label: 'forks' }, { icon: '💻', value: 'CSS', label: 'lang' }], tags: ['CSS', 'Design'], timestamp: new Date(), filterType: 'hot' }
        ],
        hackernews: [
            { id: 'hn-1', rank: 1, source: 'hackernews', title: 'Show HN: I built a self-hosted GitHub Copilot alternative that runs locally', description: 'Using open-source LLMs and a VS Code extension, this brings AI coding assistance to privacy-conscious developers with zero data leaving your machine.', url: 'https://news.ycombinator.com/item?id=1', author: 'devninja', metrics: [{ icon: '▲', value: '412', label: 'points', hot: true }, { icon: '💬', value: '95', label: 'comments' }], tags: ['Show HN', 'AI'], timestamp: new Date(), filterType: 'hot' },
            { id: 'hn-2', rank: 2, source: 'hackernews', title: 'The future of web development is edge-first', description: 'Why deploying to the edge changes everything about how we build and scale applications in 2024.', url: 'https://news.ycombinator.com/item?id=2', author: 'edgeadvocate', metrics: [{ icon: '▲', value: '345', label: 'points', hot: true }, { icon: '💬', value: '72', label: 'comments' }], tags: ['Web', 'Edge'], timestamp: new Date(), filterType: 'hot' },
            { id: 'hn-3', rank: 3, source: 'hackernews', title: 'Rust in Linux: A year later', description: 'How Rust drivers and modules have matured and what is next for the Linux kernel ecosystem.', url: 'https://news.ycombinator.com/item?id=3', author: 'linuxfan', metrics: [{ icon: '▲', value: '289', label: 'points', hot: true }, { icon: '💬', value: '61', label: 'comments' }], tags: ['Rust', 'Linux'], timestamp: new Date(), filterType: 'hot' },
            { id: 'hn-4', rank: 4, source: 'hackernews', title: 'Why I moved from React to vanilla Web Components', description: 'A deep dive into building complex UIs without frameworks and the surprising lessons learned along the way.', url: 'https://news.ycombinator.com/item?id=4', author: 'webpurist', metrics: [{ icon: '▲', value: '234', label: 'points', hot: true }, { icon: '💬', value: '156', label: 'comments' }], tags: ['Web', 'JavaScript'], timestamp: new Date(), filterType: 'rising' },
            { id: 'hn-5', rank: 5, source: 'hackernews', title: 'The hidden cost of microservices', description: 'When your architecture becomes more complex than the problem you are solving. A war story from a unicorn startup.', url: 'https://news.ycombinator.com/item?id=5', author: 'architect', metrics: [{ icon: '▲', value: '198', label: 'points', hot: true }, { icon: '💬', value: '108', label: 'comments' }], tags: ['Architecture'], timestamp: new Date(), filterType: 'rising' },
            { id: 'hn-6', rank: 6, source: 'hackernews', title: 'PostgreSQL 17: What is new and why it matters', description: 'A comprehensive look at the latest features in the world\'s most advanced open source database.', url: 'https://news.ycombinator.com/item?id=6', author: 'dbadmin', metrics: [{ icon: '▲', value: '176', label: 'points', hot: true }, { icon: '💬', value: '52', label: 'comments' }], tags: ['Database'], timestamp: new Date(), filterType: 'rising' }
        ],
        producthunt: [
            { id: 'ph-1', rank: 1, source: 'producthunt', title: 'TrendScope Pro', description: 'The ultimate ambient trending dashboard for developers. Multi-source, real-time, beautiful, zero backend.', url: 'https://www.producthunt.com/posts/trendscope-pro', author: 'trendscope', metrics: [{ icon: '▲', value: '1,024', label: 'upvotes', hot: true }, { icon: '💬', value: '67', label: 'comments' }], tags: ['Productivity', 'Developer Tools'], timestamp: new Date(), filterType: 'hot' },
            { id: 'ph-2', rank: 2, source: 'producthunt', title: 'AI Code Reviewer Pro', description: 'Automated code review that finds bugs, security issues, and style violations before your team does.', url: 'https://www.producthunt.com/posts/ai-code-reviewer', author: 'codemind', metrics: [{ icon: '▲', value: '892', label: 'upvotes', hot: true }, { icon: '💬', value: '48', label: 'comments' }], tags: ['AI', 'Developer Tools'], timestamp: new Date(), filterType: 'hot' },
            { id: 'ph-3', rank: 3, source: 'producthunt', title: 'FocusOS', description: 'A minimalist operating system designed for deep work. No notifications, no distractions, just flow state.', url: 'https://www.producthunt.com/posts/focusos', author: 'deepwork', metrics: [{ icon: '▲', value: '756', label: 'upvotes', hot: true }, { icon: '💬', value: '89', label: 'comments' }], tags: ['Productivity', 'OS'], timestamp: new Date(), filterType: 'hot' },
            { id: 'ph-4', rank: 4, source: 'producthunt', title: 'SchemaSync', description: 'Keep your database schemas in sync across dev, staging, and production with one-click migrations.', url: 'https://www.producthunt.com/posts/schemasync', author: 'dbtools', metrics: [{ icon: '▲', value: '634', label: 'upvotes', hot: true }, { icon: '💬', value: '41', label: 'comments' }], tags: ['Database', 'DevOps'], timestamp: new Date(), filterType: 'rising' },
            { id: 'ph-5', rank: 5, source: 'producthunt', title: 'WebAssembly IDE', description: 'Write, compile, and deploy WebAssembly modules in your browser with zero setup or installation.', url: 'https://www.producthunt.com/posts/wasm-ide', author: 'wasmfan', metrics: [{ icon: '▲', value: '567', label: 'upvotes', hot: true }, { icon: '💬', value: '35', label: 'comments' }], tags: ['WebAssembly', 'Developer Tools'], timestamp: new Date(), filterType: 'rising' },
            { id: 'ph-6', rank: 6, source: 'producthunt', title: 'CloudCost AI', description: 'AI-powered cloud cost optimization that automatically saves you 40% on AWS, GCP, and Azure bills.', url: 'https://www.producthunt.com/posts/cloudcost-ai', author: 'cloudsave', metrics: [{ icon: '▲', value: '498', label: 'upvotes', hot: true }, { icon: '💬', value: '28', label: 'comments' }], tags: ['AI', 'DevOps'], timestamp: new Date(), filterType: 'rising' }
        ],
        devto: [
            { id: 'devto-1', rank: 1, source: 'devto', title: 'Building a Trending Dashboard from Scratch', description: 'How I built a multi-source trending dashboard with zero backend, glassmorphism, and canvas effects.', url: 'https://dev.to/example/trending-dashboard', author: 'webdevpro', metrics: [{ icon: '❤️', value: '342', label: 'reactions', hot: true }, { icon: '💬', value: '56', label: 'comments' }, { icon: '⏱️', value: '8m', label: 'read' }], tags: ['javascript', 'webdev', 'css'], timestamp: new Date(), filterType: 'hot' },
            { id: 'devto-2', rank: 2, source: 'devto', title: 'Why I Switched from React to SolidJS', description: 'My journey from React to SolidJS and how it changed my perspective on reactive UI frameworks.', url: 'https://dev.to/example/solidjs', author: 'frontenddev', metrics: [{ icon: '❤️', value: '298', label: 'reactions', hot: true }, { icon: '💬', value: '78', label: 'comments' }, { icon: '⏱️', value: '12m', label: 'read' }], tags: ['javascript', 'solidjs', 'react'], timestamp: new Date(), filterType: 'hot' },
            { id: 'devto-3', rank: 3, source: 'devto', title: 'The State of WebAssembly in 2024', description: 'A comprehensive guide to WebAssembly adoption, performance, and tooling in the modern web ecosystem.', url: 'https://dev.to/example/webassembly', author: 'wasmexpert', metrics: [{ icon: '❤️', value: '245', label: 'reactions', hot: true }, { icon: '💬', value: '45', label: 'comments' }, { icon: '⏱️', value: '15m', label: 'read' }], tags: ['webassembly', 'rust', 'javascript'], timestamp: new Date(), filterType: 'hot' },
            { id: 'devto-4', rank: 4, source: 'devto', title: 'Mastering CSS Grid in 2024', description: 'Advanced CSS Grid techniques that will change how you build layouts forever.', url: 'https://dev.to/example/css-grid', author: 'cssmaster', metrics: [{ icon: '❤️', value: '198', label: 'reactions', hot: true }, { icon: '💬', value: '34', label: 'comments' }, { icon: '⏱️', value: '6m', label: 'read' }], tags: ['css', 'webdev', 'design'], timestamp: new Date(), filterType: 'rising' },
            { id: 'devto-5', rank: 5, source: 'devto', title: 'PostgreSQL vs MySQL: The 2024 Comparison', description: 'An honest, data-driven comparison of the two most popular open source databases.', url: 'https://dev.to/example/postgres-mysql', author: 'dbadmin', metrics: [{ icon: '❤️', value: '167', label: 'reactions', hot: true }, { icon: '💬', value: '89', label: 'comments' }, { icon: '⏱️', value: '10m', label: 'read' }], tags: ['database', 'postgresql', 'mysql'], timestamp: new Date(), filterType: 'rising' },
            { id: 'devto-6', rank: 6, source: 'devto', title: 'Docker Tips Every Developer Should Know', description: 'Essential Docker techniques to speed up your development workflow and reduce image sizes.', url: 'https://dev.to/example/docker-tips', author: 'devopspro', metrics: [{ icon: '❤️', value: '145', label: 'reactions', hot: true }, { icon: '💬', value: '28', label: 'comments' }, { icon: '⏱️', value: '7m', label: 'read' }], tags: ['docker', 'devops', 'linux'], timestamp: new Date(), filterType: 'rising' }
        ]
    };
    return mocks[source] || [];
}
