// Central, data-driven catalog for the Tech Stack section.
// Add a new language or tool by appending ONE object here, no markup changes needed.
//
// icon: the official logo's file name in tools/logos. After adding a file there,
// run tools/logos.mjs, which redraws them all as pixel art.

export const LANGUAGES = [
  { name: 'Rust',         icon: 'rust.svg',       category: 'backend',  role: 'Systems & Native Apps' },
  { name: 'Go',           icon: 'go.svg',         category: 'backend',  role: 'Low-Latency Services' },
  { name: 'TypeScript',   icon: 'typescript.svg', category: 'language', role: 'Typed JavaScript' },
  { name: 'Python',       icon: 'python.svg',     category: 'backend',  role: 'Data & APIs' },
  { name: 'Swift',        icon: 'swift.svg',      category: 'desktop',  role: 'Native macOS' },
  { name: 'React',        icon: 'react.svg',      category: 'frontend', role: 'UI Library' },
  { name: 'Vite',         icon: 'vite.svg',       category: 'frontend', role: 'Build Tool' },
  { name: 'JavaScript',   icon: 'javascript.svg', category: 'language', role: 'Core Language' },
  { name: 'CSS3',         icon: 'css3.svg',       category: 'frontend', role: 'Styling & Tokens' },
  { name: 'Tailwind CSS', icon: 'tailwindcss.svg',category: 'frontend', role: 'Utility Framework' },
  { name: 'Vue.js',       icon: 'vuedotjs.svg',   category: 'frontend', role: 'UI Framework' },
  { name: 'Flutter',      icon: 'flutter.svg',    category: 'mobile',   role: 'Cross-Platform App' },
  { name: 'Electron',     icon: 'electron.svg',   category: 'desktop',  role: 'Desktop Runtime' },
  { name: 'Laravel',      icon: 'laravel.svg',    category: 'backend',  role: 'Full-Stack PHP' },
  { name: 'PHP',          icon: 'php.svg',        category: 'language', role: 'Backend Engine' },
  { name: 'Node.js',      icon: 'nodedotjs.svg',  category: 'backend',  role: 'Runtime & Tools' },
  { name: 'MySQL',        icon: 'mysql.svg',      category: 'database', role: 'Relational DB' },
  { name: 'PostgreSQL',   icon: 'postgresql.svg', category: 'database', role: 'Relational DB' },
];

// Verified against the live environment: ~/.claude, ~/.codex, ~/.hermes,
// ~/.9router (9router + omniroute containers), ~/antigravity_blobs,
// ~/.vscode-server, running Docker services, Cloudflare Tunnel config,
// /opt/n8n-lufria, self-hosted mail stack.
export const TOOLS = [
  // AI coding and agents: the daily loop
  { name: 'Claude Code',  role: 'AI Coding Agent',    category: 'ai',    icon: 'ai/claude.svg' },
  { name: 'OpenAI Codex', role: 'AI Coding Agent',    category: 'ai',    icon: 'ai/openai.svg' },
  { name: 'Hermes Agent', role: 'Agentic Workflow',   category: 'ai',    icon: 'ai/hermes.png' },
  { name: '9Router',      role: 'AI Model Router',    category: 'ai',    icon: 'ai/9router.png' },
  { name: 'Antigravity',  role: 'Agentic IDE',        category: 'ai',    icon: 'ai/antigravity.png' },

  // Editors & Version Control
  { name: 'VS Code',      role: 'Primary Editor',     category: 'editor', icon: 'ai/vscode.png' },
  { name: 'Git',          role: 'Version Control',    category: 'vcs',   icon: 'ai/git.svg' },
  { name: 'GitHub',       role: 'Code Hosting & CI',  category: 'vcs',   icon: 'ai/github.svg' },

  // Infrastructure: the home servers
  { name: 'Docker',       role: 'Containers',         category: 'infra', icon: 'ai/docker.svg' },
  { name: 'Nginx',        role: 'Web Server',         category: 'infra', icon: 'ai/nginx.svg' },
  { name: 'Ubuntu Linux', role: 'Server OS',          category: 'infra', icon: 'ai/ubuntu.svg' },
  { name: 'Cloudflare',   role: 'Tunnels & DNS',      category: 'infra', icon: 'ai/cloudflare.svg' },

  // Automation & Ops
  { name: 'n8n',          role: 'Workflow Automation',category: 'ops',   icon: 'ai/n8n.svg' },
  { name: 'Proton Mail',  role: 'Self-Hosted Mail',   category: 'ops',   icon: 'ai/protonmail.svg' },
  { name: 'Telegram Bots',role: 'Ops Notifications',  category: 'ops',   icon: 'ai/telegram.svg' },
];

export const LANGUAGE_FILTERS = [
  { id: 'all',            label: 'All' },
  { id: 'frontend',       label: 'Frontend' },
  { id: 'backend',        label: 'Backend' },
  { id: 'mobile-desktop', label: 'Mobile and desktop' },
  { id: 'database',       label: 'Databases' },
];

export const TOOL_GROUPS = [
  { label: 'AI coding and agents', categories: ['ai'] },
  { label: 'Editor and version control', categories: ['editor', 'vcs'] },
  { label: 'Infrastructure', categories: ['infra'] },
  { label: 'Automation and ops', categories: ['ops'] },
];

/** Does a language belong under one of the filters? */
export function belongs({ name, category }, filter) {
  if (filter === 'all' || category === filter) return true;
  if (filter === 'frontend') return ['JavaScript', 'TypeScript'].includes(name);
  if (filter === 'backend') return ['PHP', 'Python', 'Go', 'Rust'].includes(name);
  return filter === 'mobile-desktop' && (['mobile', 'desktop'].includes(category) || name === 'Rust');
}
