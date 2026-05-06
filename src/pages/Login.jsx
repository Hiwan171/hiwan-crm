import { useState } from 'react';
import { Zap, Eye, EyeOff, Lock, Mail } from 'lucide-react';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('admin@hiwancrm.com');
  const [password, setPassword] = useState('123456');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email || !password) { setError('Preencha todos os campos.'); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 1200);
  };

  const handleSocialLogin = (provider) => {
    setError('');
    setInfo(`Conectando com ${provider}...`);
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 900);
  };

  const handleForgotPassword = () => {
    setError('');
    setInfo('Enviamos as instruções de recuperação para o e-mail informado.');
  };

  return (
    <div className="login-bg">
      <div className="login-box">
        <div className="login-logo">
          <div className="login-logo-icon">
            <Zap size={24} color="white" fill="white" />
          </div>
          <span className="login-logo-text">Hiwan <span>CRM</span></span>
        </div>

        <h1 className="login-title">Bem-vindo de volta!</h1>
        <p className="login-subtitle">Acesse sua conta para continuar.</p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">
              <Mail size={12} style={{ display: 'inline', marginRight: 4 }} />E-mail
            </label>
            <input
              className="input-field"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span><Lock size={12} style={{ display: 'inline', marginRight: 4 }} />Senha</span>
              <button type="button" className="link-button" onClick={handleForgotPassword}>Esqueceu?</button>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                className="input-field"
                type={showPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ paddingRight: 42 }}
              />
              <button
                type="button"
                onClick={() => setShowPw(s => !s)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ background: 'var(--danger-dim)', color: 'var(--danger)', padding: '8px 12px', borderRadius: 8, fontSize: '0.8rem', marginBottom: 12 }}>
              {error}
            </div>
          )}
          {info && (
            <div style={{ background: 'var(--info-dim)', color: 'var(--info)', padding: '8px 12px', borderRadius: 8, fontSize: '0.8rem', marginBottom: 12 }}>
              {info}
            </div>
          )}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Entrando…' : 'Entrar no sistema'}
          </button>
        </form>

        <div className="login-divider">ou continue com</div>

        <div className="login-social">
          <button type="button" className="login-social-btn" onClick={() => handleSocialLogin('Google')}>
            <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Google
          </button>
          <button type="button" className="login-social-btn" onClick={() => handleSocialLogin('Discord')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.045.03.056A19.9 19.9 0 0 0 5.99 21.044a.077.077 0 0 0 .084-.026c.462-.63.874-1.295 1.226-1.994.021-.04.001-.088-.041-.104a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
            Discord
          </button>
        </div>

        <div className="login-footer">
          Não tem conta? <a href="mailto:contato@hiwancrm.com">Fale com o time Hiwan</a>
        </div>
      </div>
    </div>
  );
}
