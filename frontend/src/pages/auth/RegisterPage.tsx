import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  Moon,
  Shield,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { TracePilotLogo } from '../../components/common/TracePilotLogo';

/**
 * RegisterPage — public user registration.
 *
 * The Backend UserRole enum: ADMIN | DEVELOPER | USER.
 * ADMIN cannot be registered publicly.
 *
 * Two roles available for public registration:
 *   - "User" (issue reporter)     → maps to backend USER role
 *   - "Developer" (investigator)  → maps to backend DEVELOPER role
 */

type UIRole = 'USER' | 'DEVELOPER_ROLE';

interface UIRoleOption {
  id: UIRole;
  label: string;
  backendRole: 'USER' | 'DEVELOPER';
  icon: React.ReactNode;
  description: string;
  capabilities: string[];
  color: string;
  bg: string;
}

const ROLE_OPTIONS: UIRoleOption[] = [
  {
    id: 'USER',
    label: 'User',
    backendRole: 'USER',
    icon: <User size={22} />,
    description: 'Creates and submits issues/problems and tracks their final status.',
    capabilities: [
      'Submit detailed bug reports',
      'Track issue status in real time',
      'Add comments and attachments',
      'Reopen resolved issues',
      'Receive status notifications',
    ],
    color: '#6366f1',
    bg: 'rgba(99,102,241,0.1)',
  },
  {
    id: 'DEVELOPER_ROLE',
    label: 'Developer',
    backendRole: 'DEVELOPER',
    icon: <ShieldCheck size={22} />,
    description: 'Receives issues assigned by Admin, investigates them, updates progress, and resolves issues.',
    capabilities: [
      'Receive assigned issues from Admin',
      'Investigate and reproduce bugs',
      'Update investigation progress',
      'Mark issues as resolved',
      'Provide resolution summaries',
    ],
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.1)',
  },
  // ADMIN is not available for public registration.
  // The admin account is seeded via seed_admin.py.
];

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [selectedUIRole, setSelectedUIRole] = useState<UIRole>('USER');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const getBackendRole = (): 'USER' | 'DEVELOPER' =>
    ROLE_OPTIONS.find((o) => o.id === selectedUIRole)!.backendRole;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim() || !password) {
      setError('Please complete all required fields.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await register({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        role: getBackendRole() as any, // Cast to any to bypass the mismatch between frontend types and new API
      });
      // Registration successful. Backend auto-activates, now we log in.
      navigate('/login', {
        state: {
          successMessage: 'Registration successful. Please sign in.',
          email: email.trim(),
        },
      });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordStrength = (): { label: string; color: string; width: string } => {
    if (password.length === 0) return { label: '', color: 'transparent', width: '0%' };
    if (password.length < 8) return { label: 'Too short', color: '#ef4444', width: '20%' };
    if (password.length < 10) return { label: 'Weak', color: '#f97316', width: '40%' };
    const hasUpper = /[A-Z]/.test(password);
    const hasNum = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    const score = [hasUpper, hasNum, hasSpecial].filter(Boolean).length;
    if (score === 0) return { label: 'Fair', color: '#eab308', width: '55%' };
    if (score === 1) return { label: 'Good', color: '#22c55e', width: '75%' };
    return { label: 'Strong', color: '#10b981', width: '100%' };
  };

  const strength = passwordStrength();
  const selectedOption = ROLE_OPTIONS.find((o) => o.id === selectedUIRole)!;

  return (
    <div className="auth-page-wrapper">
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '0.9rem',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.82rem',
            fontWeight: 500,
            color: 'var(--text-secondary)',
          }}
        >
          <ArrowLeft size={14} /> Back to Home
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          className="header-icon-btn"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>

      <div className="auth-card" style={{ maxWidth: '520px' }}>
        {/* Header */}
        <div className="auth-header">
          <div className="brand-logo auth-logo-center">
            <TracePilotLogo size={26} />
          </div>
          <h1 className="auth-title">Create Your Account</h1>
          <p className="auth-subtitle">
            Join TracePilot as a User or Developer to track and resolve defects
          </p>
        </div>

        {/* Auth Tabs Toggle */}
        <div
          style={{
            display: 'flex',
            background: 'var(--bg-surface)',
            borderRadius: '10px',
            padding: '4px',
            marginBottom: '1.5rem',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => navigate('/login')}
            style={{
              flex: 1,
              padding: '0.5rem 0.75rem',
              borderRadius: '7px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              transition: 'all 0.2s',
              background: 'transparent',
              color: 'var(--text-secondary)',
            }}
          >
            Login
          </button>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '0.5rem 0.75rem',
              borderRadius: '7px',
              border: 'none',
              cursor: 'default',
              fontWeight: '600',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              background: 'var(--primary)',
              color: '#fff',
            }}
          >
            Create Account
          </button>
        </div>

        {/* Role Selection */}
        <div style={{ marginBottom: '1.5rem' }}>
          <p
            style={{
              fontSize: '0.8rem',
              fontWeight: '700',
              color: 'var(--text-secondary)',
              marginBottom: '0.6rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            Select Your Role
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
            {ROLE_OPTIONS.map((option) => {
              const isSelected = selectedUIRole === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelectedUIRole(option.id)}
                  style={{
                    background: isSelected ? option.bg : 'var(--bg-surface)',
                    border: `1.5px solid ${isSelected ? option.color : 'var(--border-subtle)'}`,
                    borderRadius: '12px',
                    padding: '0.85rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s',
                    position: 'relative',
                  }}
                >
                  {isSelected && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '0.5rem',
                        right: '0.5rem',
                        color: option.color,
                      }}
                    >
                      <CheckCircle2 size={14} />
                    </span>
                  )}
                  <div
                    style={{
                      color: isSelected ? option.color : 'var(--text-muted)',
                      marginBottom: '0.4rem',
                    }}
                  >
                    {option.icon}
                  </div>
                  <div
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: '700',
                      color: isSelected ? option.color : 'var(--text-primary)',
                      marginBottom: '0.2rem',
                    }}
                  >
                    {option.label}
                  </div>
                  <div
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--text-muted)',
                      lineHeight: 1.4,
                    }}
                  >
                    {option.description}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Role capabilities */}
          <div
            style={{
              marginTop: '0.65rem',
              background: selectedOption.bg,
              border: `1px solid ${selectedOption.color}30`,
              borderRadius: '8px',
              padding: '0.75rem 1rem',
            }}
          >
            <p
              style={{
                fontSize: '0.72rem',
                fontWeight: '700',
                color: selectedOption.color,
                marginBottom: '0.4rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {selectedOption.label} Capabilities
            </p>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {selectedOption.capabilities.map((cap) => (
                <li
                  key={cap}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <CheckCircle2 size={11} style={{ color: selectedOption.color, flexShrink: 0 }} />
                  {cap}
                </li>
              ))}
            </ul>
          </div>

          {/* Admin note */}
          <div
            style={{
              marginTop: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.72rem',
              color: 'var(--text-muted)',
              background: 'rgba(249,115,22,0.05)',
              border: '1px solid rgba(249,115,22,0.15)',
              borderRadius: '6px',
              padding: '0.4rem 0.6rem',
            }}
          >
            <Shield size={11} style={{ color: '#f97316' }} />
            <span>
              <strong style={{ color: '#f97316' }}>Admin:</strong> Administrative accounts are managed by authorized system administrators.
            </span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="alert-box alert-danger">
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              Full Name
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="register-name"
                type="text"
                required
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Jane Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={isSubmitting}
                autoComplete="name"
                autoFocus
              />
              <User
                size={16}
                style={{
                  position: 'absolute',
                  left: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="register-email"
                type="email"
                required
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                autoComplete="email"
              />
              <Mail
                size={16}
                style={{
                  position: 'absolute',
                  left: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                required
                className="form-input"
                style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                autoComplete="new-password"
              />
              <KeyRound
                size={16}
                style={{
                  position: 'absolute',
                  left: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                style={{
                  position: 'absolute',
                  right: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  padding: 0,
                  display: 'flex',
                }}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {/* Password strength bar */}
            {password.length > 0 && (
              <div style={{ marginTop: '0.4rem' }}>
                <div
                  style={{
                    height: '3px',
                    background: 'var(--border-subtle)',
                    borderRadius: '2px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: strength.width,
                      background: strength.color,
                      borderRadius: '2px',
                      transition: 'width 0.3s, background 0.3s',
                    }}
                  />
                </div>
                <span style={{ fontSize: '0.72rem', color: strength.color, fontWeight: '600' }}>
                  {strength.label}
                </span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="register-confirm">
              Confirm Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="register-confirm"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                className="form-input"
                style={{
                  paddingLeft: '2.5rem',
                  paddingRight: '2.5rem',
                  borderColor:
                    confirmPassword && confirmPassword !== password
                      ? 'var(--danger)'
                      : undefined,
                }}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isSubmitting}
                autoComplete="new-password"
              />
              <KeyRound
                size={16}
                style={{
                  position: 'absolute',
                  left: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((p) => !p)}
                style={{
                  position: 'absolute',
                  right: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  padding: 0,
                  display: 'flex',
                }}
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {confirmPassword && confirmPassword !== password && (
              <span style={{ fontSize: '0.72rem', color: 'var(--danger)', fontWeight: '600' }}>
                Passwords do not match
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={
              isSubmitting ||
              !fullName.trim() ||
              !email.trim() ||
              !password ||
              password !== confirmPassword ||
              password.length < 8
            }
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="spin" />
                Creating Account...
              </>
            ) : (
              <>
                Create Account as {selectedOption.label}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div
          style={{
            marginTop: '1.25rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-subtle)',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
          }}
        >
          Already have an account?{' '}
          <Link to="/login" style={{ fontWeight: '600', color: 'var(--primary)' }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

