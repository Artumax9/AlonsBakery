import { AlertCircle, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ApiError } from '../../api/client';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es } from '../../i18n/es';
import { useAuth } from './useAuth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_RE = /^\+?[\d\s\-()]+$/;

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useOverlayControls(isOpen, onClose);

  if (!isOpen) return null;

  const validate = (): string | null => {
    const trimmedEmail = email.trim();
    if (mode === 'register') {
      const trimmedName = name.trim();
      if (trimmedName.length < 2 || trimmedName.length > 100) {
        return es.auth.validation.nameRequired;
      }
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      return es.auth.validation.emailInvalid;
    }
    if (mode === 'register' && phone.trim()) {
      const trimmedPhone = phone.trim();
      const digits = trimmedPhone.replace(/\D/g, '');
      if (!PHONE_ALLOWED_RE.test(trimmedPhone) || digits.length < 7 || digits.length > 20) {
        return es.auth.validation.phoneInvalid;
      }
    }
    if (mode === 'login') {
      if (!password) {
        return es.auth.validation.passwordRequired;
      }
    } else if (password.length < 8) {
      return es.auth.validation.passwordTooShort;
    }
    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const clientError = validate();
    if (clientError) {
      setError(clientError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: email.trim(), password });
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          password,
        });
      }
      setPassword('');
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(es.auth.genericError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={es.auth.loginTab}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#141413]/70 p-0 sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-white shadow-2xl sm:max-w-md sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#D6D1C9] px-5 py-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`min-h-10 rounded-xl px-4 py-2 text-base font-bold transition-colors ${
                mode === 'login'
                  ? 'bg-[#003876] text-white'
                  : 'text-[#3F3F46] hover:bg-[#F4F2EE]'
              }`}
            >
              {es.auth.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`min-h-10 rounded-xl px-4 py-2 text-base font-bold transition-colors ${
                mode === 'register'
                  ? 'bg-[#003876] text-white'
                  : 'text-[#3F3F46] hover:bg-[#F4F2EE]'
              }`}
            >
              {es.auth.registerTab}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={es.auth.close}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#141413] transition-colors hover:bg-[#F4F2EE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border-2 border-[#991B1B] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#7F1D1D]"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-base font-bold text-[#141413]">
                {es.auth.nameLabel}
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={es.auth.namePlaceholder}
                className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2.5 text-base text-[#141413] placeholder:text-[#52525B]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-base font-bold text-[#141413]">
              {es.auth.emailLabel}
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={es.auth.emailPlaceholder}
              className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2.5 text-base text-[#141413] placeholder:text-[#52525B]"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-phone" className="block text-base font-bold text-[#141413]">
                {es.auth.phoneLabel}
              </label>
              <input
                id="auth-phone"
                name="tel"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder={es.auth.phonePlaceholder}
                className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2.5 text-base text-[#141413] placeholder:text-[#52525B]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-password" className="block text-base font-bold text-[#141413]">
              {es.auth.passwordLabel}
            </label>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={es.auth.passwordPlaceholder}
              className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2.5 text-base text-[#141413] placeholder:text-[#52525B]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-12 w-full rounded-xl bg-[#003876] px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#002752] disabled:opacity-60"
          >
            {submitting
              ? es.auth.submitting
              : mode === 'login'
                ? es.auth.loginSubmit
                : es.auth.registerSubmit}
          </button>
        </form>
      </div>
    </div>
  );
}
