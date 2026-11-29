import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bug,
  CheckCircle2,
  ClipboardList,
  Code2,
  Crown,
  FileText,
  GitBranch,
  Layers,
  Menu,
  Moon,
  Plus,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Users,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';
import { TracePilotLogo } from '../components/common/TracePilotLogo';
import '../components/home/home.css';

/* ─── Scroll Reveal ─── */
function useReveal(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, visible };
}

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, visible } = useReveal();
  return (
    <div
      ref={ref}
      className={`hp-reveal ${visible ? 'hp-in-view' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ─── Demo Preview Data ─── */
interface DemoIssue {
  key: string;
  title: string;
  sev: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  sevBg: string;
  sevC: string;
  status: string;
  assignee: string;
  points: number;
  env: string;
}

const DEMO_ISSUES: DemoIssue[] = [
  {
    key: 'TP-1024',
    title: 'OAuth refresh token race condition on tab restore',
    sev: 'CRITICAL',
    sevBg: 'rgba(239,68,68,0.16)',
    sevC: '#ef4444',
    status: 'IN_TESTING',
    assignee: 'Elena Vance (Developer)',
    points: 5,
    env: 'Production API v2.4',
  },
  {
    key: 'TP-1025',
    title: 'Sprint burndown chart empty state for Day 1',
    sev: 'HIGH',
    sevBg: 'rgba(249,115,22,0.16)',
    sevC: '#f97316',
    status: 'IN_DEVELOPMENT',
    assignee: 'Marcus Chen (Developer)',
    points: 3,
    env: 'React SPA v1.8',
  },
  {
    key: 'TP-1026',
    title: 'Attachment upload returns 413 cleanly above 10MB',
    sev: 'MEDIUM',
    sevBg: 'rgba(245,158,11,0.16)',
    sevC: '#f59e0b',
    status: 'IN_REVIEW',
    assignee: 'Priya Nair (Developer)',
    points: 2,
    env: 'FastAPI Worker',
  },
  {
    key: 'TP-1027',
    title: 'Export sprint summary PDF with ReportLab footer',
    sev: 'LOW',
    sevBg: 'rgba(99,102,241,0.16)',
    sevC: '#818cf8',
    status: 'RESOLVED',
    assignee: 'Devon Park (Developer)',
    points: 2,
    env: 'Reporting Service',
  },
];

const DEMO_CHART = [
  { w: 'W1', v: 58 },
  { w: 'W2', v: 65 },
  { w: 'W3', v: 62 },
  { w: 'W4', v: 74 },
  { w: 'W5', v: 80 },
  { w: 'W6', v: 88 },
  { w: 'W7', v: 84 },
  { w: 'W8', v: 93 },
  { w: 'W9', v: 97 },
];

type PreviewTab = 'overview' | 'sprints' | 'ai' | 'security';

/* ─── Floating Pill Navbar ─── */
function Navbar({
  onNav,
  onSignIn,
  onGetStarted,
  isAuthenticated,
  user,
  dashPath,
}: {
  onNav: (id: string) => void;
  onSignIn: () => void;
  onGetStarted: () => void;
  isAuthenticated: boolean;
  user: { role: string } | null;
  dashPath: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { id: 'architecture', label: 'Platform' },
    { id: 'workspaces', label: 'Workspaces' },
    { id: 'preview', label: 'Preview' },
    { id: 'ai-engine', label: 'AI Engine' },
    { id: 'faqs', label: 'FAQs' },
  ];

  return (
    <>
      <nav
        className={`hp-nav${scrolled ? ' hp-nav--scrolled hp-nav--light-text' : ''}`}
        aria-label="Main navigation"
      >
        <div className="hp-nav-inner">
          <button className="hp-nav-brand" onClick={() => onNav('home')} aria-label="TracePilot home">
            <span className="hp-brand-mark">
              <TracePilotLogo size={18} />
            </span>
            <span className="hp-nav-brand-name">TracePilot</span>
          </button>

          <div className="hp-nav-pill">
            {links.map((l) => (
              <button key={l.id} className="hp-nav-link" onClick={() => onNav(l.id)}>
                <span>{l.label}</span>
                <span className="hp-nav-diamond" aria-hidden="true">◇</span>
              </button>
            ))}
          </div>

          <div className="hp-nav-actions">
            <button
              className="hp-theme-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {isAuthenticated && user ? (
              <button className="hp-nav-cta-outline" onClick={() => navigate(dashPath)}>
                Dashboard <ArrowRight size={14} />
              </button>
            ) : (
              <>
                <button className="hp-nav-ghost-btn" onClick={onSignIn}>
                  Sign In
                </button>
                <button className="hp-nav-cta-outline" onClick={onGetStarted}>
                  Get Started
                </button>
              </>
            )}

            <button
              className="hp-nav-mobile-btn"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </nav>

      {open && (
        <div className="hp-nav-mobile-menu">
          {links.map((l) => (
            <button
              key={l.id}
              className="hp-nav-mobile-link"
              onClick={() => {
                onNav(l.id);
                setOpen(false);
              }}
            >
              {l.label}
            </button>
          ))}
          <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.1)', margin: '0.35rem 0' }} />
          {isAuthenticated && user ? (
            <button
              className="hp-btn-white"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => {
                navigate(dashPath);
                setOpen(false);
              }}
            >
              Open Dashboard
            </button>
          ) : (
            <>
              <button
                className="hp-nav-mobile-link"
                onClick={() => {
                  onSignIn();
                  setOpen(false);
                }}
              >
                Sign In
              </button>
              <button
                className="hp-btn-white"
                style={{ width: '100%', justifyContent: 'center', marginTop: '0.35rem' }}
                onClick={() => {
                  onGetStarted();
                  setOpen(false);
                }}
              >
                Get Started Free
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}

/* ─── 3D Studio Hero Stage (Dribbble 00:00 - 00:03) ─── */
function HeroStage({ onGetStarted, onExplore }: { onGetStarted: () => void; onExplore: () => void }) {
  const stageRef = useRef<HTMLElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty('--mx', nx.toFixed(3));
    el.style.setProperty('--my', ny.toFixed(3));
  };

  const handleMouseLeave = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--mx', '0');
    el.style.setProperty('--my', '0');
  };

  return (
    <section
      id="home"
      ref={stageRef}
      className="hp-hero-stage"
      aria-labelledby="hero-h1"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="hp-hero-3d-canvas" aria-hidden="true">
        <img
          src="/3d/hero-3d-glass.jpg"
          alt=""
          className="hp-hero-3d-media"
          draggable={false}
        />
      </div>
      <div className="hp-hero-spotlight" aria-hidden="true" />

      <div className="hp-hero-crystal-tag hp-hero-crystal-left" aria-hidden="true">
        <Bug size={12} /> SQLSTATE 23505 Safe
      </div>
      <div className="hp-hero-crystal-tag hp-hero-crystal-right" aria-hidden="true">
        <ShieldCheck size={12} /> 6-State Sprint FSM
      </div>

      <div className="hp-hero-inner">
        <h1 className="hp-hero-h1" id="hero-h1">
          Track Bugs.<br />Ship Faster.
        </h1>
        <p className="hp-hero-sub">
          The intelligent defect tracking and Agile sprint layer for modern software engineering teams.
        </p>
        <div className="hp-hero-actions">
          <button className="hp-btn-white" onClick={onGetStarted}>
            Get Started Free
          </button>
          <button className="hp-btn-obsidian" onClick={onExplore}>
            Explore Workspace
          </button>
        </div>
      </div>
    </section>
  );
}

/* ─── Kinetic 3D Stat Switcher (Dribbble 00:04 - 00:07) ─── */
function KineticStatSection() {
  const pillars = [
    {
      verb: 'Resolve',
      noun: 'bugs with us',
      icon: <Bug size={24} />,
      value: '97%',
      caption: 'Sprint Defect Resolution Rate',
      label: 'Defects',
    },
    {
      verb: 'Ship',
      noun: 'sprints with us',
      icon: <Zap size={24} />,
      value: '6-State',
      caption: 'Approval-Guarded Sprint FSM',
      label: 'Sprints',
    },
    {
      verb: 'Verify',
      noun: 'code with us',
      icon: <ShieldCheck size={24} />,
      value: '520+',
      caption: 'Automated Pytest Checks Passing',
      label: 'Tests',
    },
  ];

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % pillars.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [pillars.length]);

  const current = pillars[idx];

  return (
    <section className="hp-kinetic-wrap" aria-label="Platform highlights">
      <Reveal>
        <div className="hp-kinetic-phrase">
          <span>{current.verb}</span>
          <button
            type="button"
            className="hp-keycap-3d"
            onClick={() => setIdx((prev) => (prev + 1) % pillars.length)}
            aria-label="Switch highlight metric"
            title="Click to cycle metric"
          >
            {current.icon}
          </button>
          <span className="hp-kinetic-highlight">{current.noun}</span>
        </div>

        <div className="hp-kinetic-divider" aria-hidden="true" />

        <div className="hp-kinetic-val">{current.value}</div>
        <div className="hp-kinetic-caption">{current.caption}</div>

        <div className="hp-kinetic-dots">
          {pillars.map((p, i) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setIdx(i)}
              className={`hp-kinetic-dot${idx === i ? ' active' : ''}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ─── Dual 3D Bento Showcase (Dribbble 00:08 - 00:09) ─── */
function BentoShowcaseSection() {
  return (
    <section className="hp-container hp-section-py" id="architecture" aria-labelledby="bento-h2">
      <Reveal>
        <div style={{ textAlign: 'center' }}>
          <span className="hp-pill-tag">Core Architecture</span>
          <h2 className="hp-h2 hp-h2-center" id="bento-h2">Start shipping now</h2>
          <p className="hp-h2-sub hp-h2-sub-center">
            From concurrent-safe issue keys to formal sprint approval gates — everything your team needs to move cleanly from bug discovery to release.
          </p>
        </div>
      </Reveal>

      <div className="hp-bento-3d-grid">
        <Reveal delay={40}>
          <div className="hp-bento-3d-card">
            <img
              src="/3d/bento-3d-layers.jpg"
              alt="3D stacked glass architecture rings"
              className="hp-bento-3d-img"
              draggable={false}
            />
            <div className="hp-bento-3d-overlay" aria-hidden="true" />
            <div className="hp-bento-3d-content">
              <div className="hp-bento-3d-title">Concurrent-Safe Defect Engine</div>
              <p className="hp-bento-3d-desc">
                Atomic PostgreSQL savepoint issue keys, full triage FSM, backlog eligibility filtering, and transactional audit logging.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="hp-bento-3d-card">
            <img
              src="/3d/hero-3d-glass.jpg"
              alt="3D interlocking glass sprint rings"
              className="hp-bento-3d-img"
              style={{ objectPosition: '54% 48%', transform: 'scale(1.16)' }}
              draggable={false}
            />
            <div className="hp-bento-3d-overlay" aria-hidden="true" />
            <div className="hp-bento-3d-content">
              <div className="hp-bento-3d-title">6-State Agile Sprint System</div>
              <p className="hp-bento-3d-desc">
                Single active sprint enforcement, unresolved-issue approval guards, real burndown data, and ReportLab PDF exports.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── 3-Column Glowing Role Workspaces (Dribbble 00:10 - 00:12) ─── */
function RoleWorkspacesSection({ onRegister, onSignIn }: { onRegister: () => void; onSignIn: () => void }) {
  const tiers = [
    {
      variant: 'silver',
      icon: <Users size={20} color="#e2e8f0" />,
      pill: 'Public Signup',
      pillStyle: { background: 'rgba(226,232,240,0.12)', color: '#e2e8f0', border: '1px solid rgba(226,232,240,0.28)' },
      name: 'User',
      tagline: 'For bug reporters & QA stakeholders',
      metric: 'Reporter',
      metricSub: 'Open Registration',
      btnText: 'Register as User',
      btnSolid: false,
      onClick: onRegister,
      perms: [
        'Submit detailed defect & bug reports',
        'Upload screenshots & repro logs',
        'Verify fixes & reopen or close',
        'Real-time WebSocket status updates',
      ],
    },
    {
      variant: 'blue',
      icon: <Code2 size={20} color="#60a5fa" />,
      pill: 'Engineering Core',
      pillStyle: { background: 'rgba(29,107,255,0.28)', color: '#93c5fd', border: '1px solid rgba(96,165,250,0.45)' },
      name: 'Developer',
      tagline: 'For engineers investigating & fixing',
      metric: 'Builder',
      metricSub: 'Open Registration',
      btnText: 'Register as Developer',
      btnSolid: true,
      onClick: onRegister,
      perms: [
        'Execute assigned sprint backlogs',
        'Transition IN_DEV → IN_TESTING → RESOLVED',
        'Use Groq & Gemini AI diagnostics',
        'Submit sprints for Admin approval',
      ],
    },
    {
      variant: 'orange',
      icon: <Crown size={20} color="#fb923c" />,
      pill: 'Restricted Portal',
      pillStyle: { background: 'rgba(249,115,22,0.16)', color: '#fb923c', border: '1px solid rgba(249,115,22,0.38)' },
      name: 'Admin',
      tagline: 'For authorized system administrator only',
      metric: 'Governance',
      metricSub: 'Protected Access',
      btnText: 'Admin Sign In',
      btnSolid: false,
      onClick: onSignIn,
      perms: [
        'Exclusive Admin Portal authorization',
        'Triage bugs & assign sprint developers',
        'Approve or request sprint rework',
        'Inspect immutable audit trail & health',
      ],
    },
  ];

  return (
    <section className="hp-container hp-section-py" id="workspaces" aria-labelledby="roles-h2">
      <Reveal>
        <div style={{ textAlign: 'center' }}>
          <h2 className="hp-h2 hp-h2-center" id="roles-h2">Workspaces</h2>
          <p className="hp-h2-sub hp-h2-sub-center">
            Strict canonical role isolation. Open registration for Users and Developers, with a locked Admin portal for governance.
          </p>
        </div>
      </Reveal>

      <div className="hp-roles-grid">
        {tiers.map((t, i) => (
          <Reveal key={t.name} delay={i * 75}>
            <div className={`hp-role-tier hp-role-tier--${t.variant}`}>
              <div className="hp-role-tier-top">
                <div className="hp-role-orb">{t.icon}</div>
                <span className="hp-role-pill" style={t.pillStyle}>{t.pill}</span>
              </div>
              <h3 className="hp-role-name">{t.name}</h3>
              <p className="hp-role-tagline">{t.tagline}</p>
              <div className="hp-role-metric">
                {t.metric} <span>/ {t.metricSub}</span>
              </div>
              <button
                type="button"
                onClick={t.onClick}
                className={`hp-role-btn ${t.btnSolid ? 'hp-role-btn--solid' : 'hp-role-btn--ghost'}`}
              >
                {t.btnText} <ArrowRight size={14} />
              </button>
              <ul className="hp-role-list">
                {t.perms.map((p) => (
                  <li key={p}>
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ─── Interactive 4-Tab Workspace Preview ─── */
function WorkspacePreviewSection() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('overview');
  const [selectedIssue, setSelectedIssue] = useState<DemoIssue>(DEMO_ISSUES[0]);

  const health = [
    { label: 'Critical', n: 3, pct: 15, c: '#ef4444' },
    { label: 'High', n: 7, pct: 32, c: '#f97316' },
    { label: 'Medium', n: 11, pct: 50, c: '#f59e0b' },
    { label: 'Low', n: 3, pct: 15, c: '#818cf8' },
  ];

  const tabs: { id: PreviewTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 size={12} /> },
    { id: 'sprints', label: 'Sprint Board', icon: <GitBranch size={12} /> },
    { id: 'ai', label: 'AI Diagnostics', icon: <Sparkles size={12} /> },
    { id: 'security', label: 'Audit & RBAC', icon: <ShieldCheck size={12} /> },
  ];

  return (
    <section className="hp-container hp-section-py" id="preview" aria-labelledby="preview-h2">
      <Reveal>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="hp-pill-tag">Interactive Product Preview</span>
          <h2 className="hp-h2 hp-h2-center" id="preview-h2">See the workspace in action</h2>
          <p className="hp-h2-sub hp-h2-sub-center">
            Switch between Overview, Sprint Board, AI Diagnostics, and Immutable Audit views below.
          </p>
        </div>
      </Reveal>

      <Reveal delay={90}>
        <div className="hp-preview-wrap">
          <div className="hp-preview-frame">
            <div className="hp-preview-bar">
              <div className="hp-preview-bar-left">
                <div className="hp-pw-dot hp-pw-dot-r" aria-hidden="true" />
                <div className="hp-pw-dot hp-pw-dot-a" aria-hidden="true" />
                <div className="hp-pw-dot hp-pw-dot-g" aria-hidden="true" />
                <span className="hp-pw-title">tracepilot.app / workspace</span>
              </div>

              <div className="hp-pw-tabs" role="tablist" aria-label="Workspace preview tabs">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === t.id}
                    className={`hp-pw-tab${activeTab === t.id ? ' active' : ''}`}
                    onClick={() => setActiveTab(t.id)}
                  >
                    {t.icon} {t.label}
                  </button>
                ))}
              </div>

              <span className="hp-pw-badge">
                <span className="hp-pw-badge-dot" aria-hidden="true" />
                LIVE DEMO
              </span>
            </div>

            <div className="hp-preview-body">
              <div className="hp-preview-sidebar">
                {tabs.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className={`hp-pw-nav-item${activeTab === n.id ? ' active' : ''}`}
                    onClick={() => setActiveTab(n.id)}
                  >
                    {n.icon} {n.label}
                  </button>
                ))}
                <div
                  style={{
                    marginTop: 'auto',
                    padding: '0.68rem',
                    borderRadius: 10,
                    background: 'rgba(16,185,129,0.08)',
                    border: '1px solid rgba(16,185,129,0.22)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.66rem', fontWeight: 700, color: '#10b981' }}>
                    <Wifi size={11} /> WebSocket Connected
                  </div>
                  <div style={{ fontSize: '0.62rem', color: 'var(--hp-text-3)', marginTop: '0.2rem' }}>
                    DB-Persisted Replay Active
                  </div>
                </div>
              </div>

              <div className="hp-preview-main">
                {activeTab === 'overview' && (
                  <>
                    <div className="hp-pw-stats-row">
                      {[
                        { v: '24', l: 'Total Issues' },
                        { v: '17', l: 'Resolved' },
                        { v: '7', l: 'Open' },
                        { v: '86%', l: 'Sprint Health' },
                      ].map((s) => (
                        <div key={s.l} className="hp-pw-stat">
                          <div className="hp-pw-stat-v">{s.v}</div>
                          <div className="hp-pw-stat-l">{s.l}</div>
                        </div>
                      ))}
                    </div>

                    <div className="hp-pw-section-label">
                      <span>Recent Issues (Click row to inspect)</span>
                      <span style={{ color: 'var(--hp-blue-soft)' }}>PostgreSQL Savepoint Safe</span>
                    </div>

                    {DEMO_ISSUES.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setSelectedIssue(item)}
                        className={`hp-pw-issue-row${selectedIssue.key === item.key ? ' selected' : ''}`}
                      >
                        <span className="hp-pw-issue-key">{item.key}</span>
                        <span className="hp-pw-issue-title">{item.title}</span>
                        <span className="hp-pw-badge-sev" style={{ background: item.sevBg, color: item.sevC }}>
                          {item.sev}
                        </span>
                      </button>
                    ))}

                    <div style={{ marginTop: '0.9rem', height: '74px' }} aria-hidden="true">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={DEMO_CHART}>
                          <defs>
                            <linearGradient id="hpAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#1d6bff" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#1d6bff" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <Area type="monotone" dataKey="v" stroke="#3b82f6" strokeWidth={2.2} fill="url(#hpAreaGrad)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                )}

                {activeTab === 'sprints' && (
                  <>
                    <div className="hp-pw-section-label">
                      <span>6-State Sprint Lifecycle (Single Active Sprint Rule)</span>
                      <span style={{ color: '#10b981' }}>210 / 240 hrs</span>
                    </div>
                    <div className="hp-pw-fsm-strip">
                      <span className="hp-pw-fsm-pill done">PLANNED</span>
                      <span className="hp-pw-fsm-pill done">ACTIVE</span>
                      <span className="hp-pw-fsm-pill current">IN_PROGRESS</span>
                      <span className="hp-pw-fsm-pill">READY_FOR_APPROVAL</span>
                      <span className="hp-pw-fsm-pill">COMPLETED</span>
                    </div>
                    <div className="hp-pw-kanban">
                      <div className="hp-pw-kcol">
                        <div className="hp-pw-kcol-head"><span>In Dev</span><span>2</span></div>
                        <div className="hp-pw-kcard">
                          <div className="hp-pw-issue-key">TP-1025</div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--hp-text)', marginTop: '0.2rem' }}>Burndown empty state</div>
                        </div>
                        <div className="hp-pw-kcard">
                          <div className="hp-pw-issue-key">TP-1029</div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--hp-text)', marginTop: '0.2rem' }}>Webhook HMAC guard</div>
                        </div>
                      </div>
                      <div className="hp-pw-kcol">
                        <div className="hp-pw-kcol-head"><span>In Testing</span><span>1</span></div>
                        <div className="hp-pw-kcard">
                          <div className="hp-pw-issue-key">TP-1024</div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--hp-text)', marginTop: '0.2rem' }}>OAuth token lock</div>
                        </div>
                      </div>
                      <div className="hp-pw-kcol">
                        <div className="hp-pw-kcol-head"><span>Resolved</span><span>17</span></div>
                        <div className="hp-pw-kcard" style={{ borderColor: 'rgba(16,185,129,0.28)' }}>
                          <div className="hp-pw-issue-key" style={{ color: '#10b981' }}>TP-1027</div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--hp-text)', marginTop: '0.2rem' }}>ReportLab PDF stream</div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'ai' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div className="hp-pw-section-label">
                      <span>Groq + Gemini Advisory Assistant</span>
                      <span style={{ color: '#818cf8' }}>Strictly Read-Only</span>
                    </div>
                    <div style={{ padding: '0.75rem 0.9rem', borderRadius: 10, background: 'var(--hp-surface-b)', border: '1px solid var(--hp-border)', fontSize: '0.76rem', color: 'var(--hp-text-2)' }}>
                      <strong style={{ color: 'var(--hp-text)' }}>Prompt:</strong> Analyze root cause & regression tests for <code>TP-1024</code>
                    </div>
                    <div style={{ padding: '0.85rem 0.95rem', borderRadius: 10, background: 'rgba(29,107,255,0.08)', border: '1px solid rgba(59,130,246,0.28)', fontSize: '0.76rem', color: 'var(--hp-text)', lineHeight: 1.6 }}>
                      <strong style={{ color: 'var(--hp-blue-soft)' }}>Advisory Root-Cause Hypothesis:</strong><br />
                      1. Concurrent <code>/auth/refresh</code> requests invalidate rotated tokens mid-flight.<br />
                      2. Suggested regression test: simulate 3 parallel 401 responses and assert single refresh lock.<br />
                      <span style={{ display: 'inline-block', marginTop: '0.4rem', fontSize: '0.68rem', color: 'var(--hp-text-3)' }}>
                        Advisory only — never alters DB state autonomously.
                      </span>
                    </div>
                  </div>
                )}

                {activeTab === 'security' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <div className="hp-pw-section-label">
                      <span>Immutable Transactional Audit Stream</span>
                      <span style={{ color: '#10b981' }}>Zero Unrecorded Changes</span>
                    </div>
                    {[
                      { action: 'SPRINT_APPROVED', actor: 'ajaykumarkr07@gmail.com', meta: 'Sprint 14 → COMPLETED' },
                      { action: 'ISSUE_STATUS_CHANGED', actor: 'elena.dev@tracepilot.io', meta: 'TP-1024 → IN_TESTING' },
                      { action: 'AUTH_LOGIN', actor: 'marcus.dev@tracepilot.io', meta: 'JWT httponly issued' },
                      { action: 'ADMIN_SIGNUP_BLOCKED', actor: 'RBAC Schema Guard', meta: '403 Forbidden' },
                    ].map((ev) => (
                      <div key={ev.action} className="hp-pw-issue-row" style={{ cursor: 'default' }}>
                        <span className="hp-pw-issue-key" style={{ minWidth: 162 }}>{ev.action}</span>
                        <span className="hp-pw-issue-title" style={{ color: 'var(--hp-text-2)' }}>{ev.actor}</span>
                        <span className="hp-pw-badge-sev" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>
                          {ev.meta}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="hp-preview-chart-panel">
                <div>
                  <div className="hp-pw-section-label" style={{ marginBottom: '0.55rem' }}>Issue Inspector</div>
                  <div className="hp-pw-inspector-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className="hp-pw-issue-key">{selectedIssue.key}</span>
                      <span className="hp-pw-badge-sev" style={{ background: selectedIssue.sevBg, color: selectedIssue.sevC }}>
                        {selectedIssue.sev}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--hp-text)', lineHeight: 1.4, marginBottom: '0.55rem' }}>
                      {selectedIssue.title}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--hp-text-2)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <div>Status: <strong style={{ color: 'var(--hp-blue-soft)' }}>{selectedIssue.status}</strong></div>
                      <div>Assignee: <strong>{selectedIssue.assignee}</strong></div>
                      <div>Points: <strong>{selectedIssue.points} pts</strong> · {selectedIssue.env}</div>
                    </div>
                  </div>

                  <div className="hp-pw-section-label" style={{ marginBottom: '0.5rem' }}>Severity Mix</div>
                  {health.map((h) => (
                    <div key={h.label} className="hp-pw-health-row">
                      <span className="hp-pw-health-label">{h.label}</span>
                      <div className="hp-pw-health-bar">
                        <div className="hp-pw-health-fill" style={{ width: `${h.pct}%`, background: h.c }} />
                      </div>
                      <span className="hp-pw-health-n">{h.n}</span>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid var(--hp-border)', paddingTop: '0.75rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--hp-text)' }}>86%</div>
                  <div style={{ fontSize: '0.6rem', color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                    Sprint On Track
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── Holographic 3D Aurora Banner (Dribbble 00:13 - 00:15) ─── */
function AuroraAIBanner({ onGetStarted }: { onGetStarted: () => void }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="hp-container hp-section-py" id="ai-engine" aria-labelledby="aurora-h2">
      <Reveal>
        <div className="hp-aurora-banner">
          <img
            src="/3d/aurora-silk-bg.jpg"
            alt=""
            className="hp-aurora-bg-img"
            aria-hidden="true"
            draggable={false}
          />
          <div className="hp-aurora-scrim" aria-hidden="true" />

          <div
            className="hp-aurora-reveal-box"
            onClick={() => setRevealed((v) => !v)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setRevealed((v) => !v); }}
          >
            <div className="hp-aurora-stars" aria-hidden="true" />
            <div style={{ position: 'relative', zIndex: 2 }}>
              <div style={{ fontSize: '0.68rem', fontFamily: 'JetBrains Mono, monospace', color: '#93c5fd', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.65rem' }}>
                {revealed ? 'Groq Fallback + Gemini Ready' : 'Interactive AI Preview'}
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#ffffff', marginBottom: '1rem' }}>
                {revealed ? 'Mode: Read-Only Advisory' : 'Inspect TracePilot AI'}
              </div>
              {revealed ? (
                <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: 1.55, marginBottom: '1.15rem' }}>
                  Root-cause analysis, repro guides, regression test cases, and sprint summaries without touching production records.
                </p>
              ) : null}
              <button
                type="button"
                className="hp-btn-white"
                style={{ padding: '0.58rem 1.25rem', fontSize: '0.82rem' }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (revealed) onGetStarted();
                  else setRevealed(true);
                }}
              >
                {revealed ? 'Try in Workspace' : 'Reveal AI Capabilities'}
              </button>
            </div>
          </div>

          <div className="hp-aurora-right">
            <h2 className="hp-aurora-title" id="aurora-h2">
              Advisory AI<br />Engine
            </h2>
            <p style={{ fontSize: '0.94rem', color: '#dbeafe', lineHeight: 1.6, marginBottom: '1.35rem', maxWidth: '430px' }}>
              Dual-provider Groq and Google Gemini intelligence built directly into Developer & Admin dashboards.
            </p>
            <div className="hp-aurora-metrics">
              <div>
                <div className="hp-aurora-metric-v">02</div>
                <div className="hp-aurora-metric-l">AI Providers</div>
              </div>
              <div>
                <div className="hp-aurora-metric-v">07</div>
                <div className="hp-aurora-metric-l">Advisory Endpoints</div>
              </div>
              <div>
                <div className="hp-aurora-metric-v">00</div>
                <div className="hp-aurora-metric-l">Auto DB Mutations</div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── Interactive 6-Stage Delivery Pipeline ─── */
function WorkflowSection() {
  const [activeIdx, setActiveIdx] = useState(0);

  const steps = [
    {
      n: '01',
      icon: <ClipboardList size={17} />,
      title: 'Backlog',
      desc: 'Reported & prioritized.',
      actor: 'USER / ADMIN',
      detail: 'Users file defects with steps & files. Resolved and closed items are filtered out automatically.',
    },
    {
      n: '02',
      icon: <Target size={17} />,
      title: 'Sprint Plan',
      desc: 'Capacity allocated.',
      actor: 'ADMIN',
      detail: 'Admin creates a PLANNED sprint, sets capacity hours, and assigns a developer (PLANNED → ACTIVE).',
    },
    {
      n: '03',
      icon: <Activity size={17} />,
      title: 'Execution',
      desc: 'Fixes implemented.',
      actor: 'DEVELOPER',
      detail: 'Developer transitions sprint to IN_PROGRESS, diagnoses defects with AI, and ships fixes.',
    },
    {
      n: '04',
      icon: <CheckCircle2 size={17} />,
      title: 'Verification',
      desc: 'Testing & review.',
      actor: 'DEVELOPER / USER',
      detail: 'Issues pass IN_REVIEW → IN_TESTING → RESOLVED, then reporters verify before final closure.',
    },
    {
      n: '05',
      icon: <Shield size={17} />,
      title: 'Approval',
      desc: 'Admin signs off.',
      actor: 'ADMIN',
      detail: 'Sprint submits READY_FOR_APPROVAL. Approval succeeds only when all sprint issues are resolved.',
    },
    {
      n: '06',
      icon: <FileText size={17} />,
      title: 'Release PDF',
      desc: 'Report & rollover.',
      actor: 'SYSTEM / ADMIN',
      detail: 'ReportLab streams the sprint summary PDF in memory and safely rolls over unfinished work.',
    },
  ];

  const current = steps[activeIdx];

  return (
    <section className="hp-container hp-section-py" id="workflow" aria-labelledby="wf-h2">
      <Reveal>
        <div style={{ textAlign: 'center' }}>
          <span className="hp-pill-tag">Delivery Pipeline</span>
          <h2 className="hp-h2 hp-h2-center" id="wf-h2">From Backlog to Release</h2>
          <p className="hp-h2-sub hp-h2-sub-center">
            Select any stage to see the exact actor role and state transition guardrails.
          </p>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="hp-wf-steps">
          {steps.map((s, i) => (
            <button
              key={s.n}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`hp-wf-step${activeIdx === i ? ' active' : ''}`}
            >
              <div className="hp-wf-num">{s.n}</div>
              <div className="hp-wf-icon" aria-hidden="true">{s.icon}</div>
              <div className="hp-wf-title">{s.title}</div>
              <div className="hp-wf-desc">{s.desc}</div>
            </button>
          ))}
        </div>

        <div className="hp-wf-detail" role="region" aria-live="polite">
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--hp-blue-soft)', marginBottom: '0.3rem' }}>
              Stage {current.n} · {current.title}
            </div>
            <div style={{ fontSize: '0.94rem', color: 'var(--hp-text)', fontWeight: 500 }}>
              {current.detail}
            </div>
          </div>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.7rem',
              fontWeight: 700,
              padding: '0.35rem 0.75rem',
              borderRadius: 8,
              background: 'rgba(29,107,255,0.14)',
              border: '1px solid rgba(59,130,246,0.3)',
              color: 'var(--hp-blue-soft)',
              whiteSpace: 'nowrap',
            }}
          >
            {current.actor}
          </span>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── FAQs Accordion (Dribbble 00:16 - 00:17) ─── */
function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What is TracePilot?',
      a: 'TracePilot is a full-stack software defect tracking and Agile sprint management system built with FastAPI, PostgreSQL (async SQLAlchemy 2.0), React, TypeScript, WebSockets, and Advisory AI.',
    },
    {
      q: 'How are User, Developer, and Admin permissions separated?',
      a: 'Public registration allows User (reporter) and Developer accounts only. The Admin portal and governance endpoints (user management, sprint approvals, triage assignments) are strictly locked to the seeded Administrator account.',
    },
    {
      q: 'How does TracePilot prevent duplicate issue keys under concurrent requests?',
      a: 'Issue inserts run inside a PostgreSQL savepoint retry loop (up to 10 attempts) matching SQLSTATE 23505 on the ix_issues_issue_key constraint, returning HTTP 409 safely instead of failing with 500 errors.',
    },
    {
      q: 'What happens during the 6-state Sprint approval lifecycle?',
      a: 'Sprints move through PLANNED → ACTIVE → IN_PROGRESS → READY_FOR_APPROVAL → COMPLETED → ARCHIVED. Only one active sprint per project is permitted, and Admin approval requires all sprint issues to be RESOLVED or CLOSED.',
    },
    {
      q: 'Can the TracePilot AI Assistant modify database records or close issues?',
      a: 'No. TracePilot AI (powered by Groq with automatic fallback and Google Gemini) is strictly read-only and advisory. All issue status changes, assignments, and approvals must be explicitly executed by authenticated users.',
    },
  ];

  return (
    <section className="hp-container hp-section-py" id="faqs" aria-labelledby="faq-h2">
      <div className="hp-faq-wrap">
        <Reveal>
          <div style={{ textAlign: 'center' }}>
            <h2 className="hp-h2 hp-h2-center" id="faq-h2">FAQs.</h2>
            <p className="hp-h2-sub hp-h2-sub-center">
              Everything you need to know about TracePilot architecture, security, and Agile workflows.
            </p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="hp-faq-list">
            {faqs.map((item, i) => {
              const isOpen = openIdx === i;
              return (
                <div key={item.q} className={`hp-faq-item${isOpen ? ' open' : ''}`}>
                  <button
                    type="button"
                    className="hp-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : i)}
                  >
                    <span>{item.q}</span>
                    <Plus size={18} className="hp-faq-plus" aria-hidden="true" />
                  </button>
                  {isOpen && <div className="hp-faq-body">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── Cosmic Starry Horizon Final CTA (Dribbble 00:18 - 00:20) ─── */
function HorizonCTA({ onGetStarted, onSignIn }: { onGetStarted: () => void; onSignIn: () => void }) {
  return (
    <section className="hp-horizon-cta" aria-labelledby="cta-h2">
      <div className="hp-horizon-stars" aria-hidden="true" />
      <div className="hp-horizon-planet" aria-hidden="true" />

      <Reveal>
        <div className="hp-horizon-inner">
          <h2 className="hp-horizon-h2" id="cta-h2">
            Launch TracePilot,<br />ship better software
          </h2>
          <div className="hp-hero-actions">
            <button type="button" className="hp-btn-white" onClick={onGetStarted}>
              Get Started Free <ArrowRight size={15} />
            </button>
            <button type="button" className="hp-btn-obsidian" onClick={onSignIn}>
              Sign In
            </button>
          </div>

          <div className="hp-dock-tiles" aria-label="Quick links">
            <a
              href="http://127.0.0.1:8000/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="hp-dock-tile"
              title="FastAPI Swagger Docs"
              aria-label="FastAPI Swagger Docs"
            >
              <FileText size={19} />
            </a>
            <button
              type="button"
              onClick={onSignIn}
              className="hp-dock-tile"
              title="Open Workspace Login"
              aria-label="Open Workspace Login"
            >
              <Layers size={19} />
            </button>
            <a
              href="https://github.com/AjayKumarKR07/TracePilot"
              target="_blank"
              rel="noopener noreferrer"
              className="hp-dock-tile"
              title="TracePilot on GitHub"
              aria-label="TracePilot on GitHub"
            >
              <GitBranch size={19} />
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ─── Minimalist Footer ─── */
function Footer({ onNav }: { onNav: (id: string) => void }) {
  const navigate = useNavigate();
  return (
    <footer className="hp-footer" aria-label="Site footer">
      <div className="hp-footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className="hp-brand-mark" style={{ width: 28, height: 28 }}>
            <TracePilotLogo size={15} />
          </span>
          <span style={{ fontWeight: 700, color: 'var(--hp-text)', fontSize: '0.96rem' }}>TracePilot</span>
          <span style={{ fontSize: '0.8rem', marginLeft: '0.5rem' }}>&copy; 2026 Ajay Kumar K R</span>
        </div>

        <ul className="hp-footer-links">
          <li><button onClick={() => onNav('home')}>Home</button></li>
          <li><button onClick={() => onNav('architecture')}>Architecture</button></li>
          <li><button onClick={() => onNav('workspaces')}>Workspaces</button></li>
          <li><button onClick={() => onNav('preview')}>Preview</button></li>
          <li><button onClick={() => onNav('faqs')}>FAQs</button></li>
          <li><button onClick={() => navigate('/login')}>Sign In</button></li>
          <li>
            <a href="https://github.com/AjayKumarKR07/TracePilot" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════════ */
export const HomePage: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const navigate = useNavigate();

  const getDashPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin-dashboard';
    if (user.role === 'DEVELOPER') return '/developer-dashboard';
    return '/dashboard';
  };
  const dashPath = getDashPath();

  const scrollTo = (id: string) => {
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleGetStarted = () => {
    if (isAuthenticated && user) {
      navigate(dashPath);
      return;
    }
    navigate('/register');
  };

  if (isLoading) return null;
  if (isAuthenticated && user) return <Navigate to={dashPath} replace />;

  return (
    <div className="hp-root">
      <div className="hp-content">
        <Navbar
          onNav={scrollTo}
          onSignIn={() => navigate('/login')}
          onGetStarted={handleGetStarted}
          isAuthenticated={isAuthenticated}
          user={user}
          dashPath={dashPath}
        />
        <main>
          <HeroStage onGetStarted={handleGetStarted} onExplore={() => scrollTo('preview')} />
          <KineticStatSection />
          <hr className="hp-divider" />
          <BentoShowcaseSection />
          <hr className="hp-divider" />
          <RoleWorkspacesSection
            onRegister={handleGetStarted}
            onSignIn={() => navigate('/login')}
          />
          <hr className="hp-divider" />
          <WorkspacePreviewSection />
          <hr className="hp-divider" />
          <WorkflowSection />
          <AuroraAIBanner onGetStarted={handleGetStarted} />
          <FAQSection />
          <HorizonCTA onGetStarted={handleGetStarted} onSignIn={() => navigate('/login')} />
        </main>
        <Footer onNav={scrollTo} />
      </div>
    </div>
  );
};
