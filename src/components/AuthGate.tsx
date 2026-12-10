import React, { useState } from 'react';
import { Eye, EyeOff, HeartHandshake, Lock, Mail, UserPlus } from 'lucide-react';
import { signInWithEmail, signUpWithEmail } from '../lib/supabase';

interface AuthGateProps {
  coupleName: string;
}

export const AuthGate: React.FC<AuthGateProps> = ({ coupleName }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim() || !password) return;

    setLoading(true);
    if (mode === 'login') {
      const res = await signInWithEmail(email.trim(), password);
      if (!res.ok) setError(res.error ?? 'Não foi possível entrar.');
    } else {
      const res = await signUpWithEmail(email.trim(), password);
      if (!res.ok) {
        setError(res.error ?? 'Não foi possível cadastrar.');
      } else if (res.needsConfirmation) {
        setInfo(
          'Cadastro criado! Verifique seu e-mail para confirmar (ou desative "Confirm email" em Authentication → Providers → Email no Supabase para entrar direto).'
        );
      }
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        background: 'var(--bg-app)',
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 430,
          padding: 28,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 18,
              background: 'var(--hero-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: 'var(--shadow-accent)',
            }}
          >
            <HeartHandshake size={28} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>{coupleName}</h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Acesse com seu e-mail e senha para gerenciar finanças e metas juntos
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setMode('login');
              setError(null);
              setInfo(null);
            }}
          >
            Entrar
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'signup' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setMode('signup');
              setError(null);
              setInfo(null);
            }}
          >
            <UserPlus size={14} /> Primeiro Acesso
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="label">E-mail</label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                className="input"
                type="email"
                placeholder="seuemail@gmail.com"
                style={{ paddingLeft: 38 }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Senha</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                className="input"
                type={showPassword ? 'text' : 'password'}
                placeholder="Digite sua senha"
                style={{ paddingLeft: 38, paddingRight: 40 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Mostrar senha"
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              style={{
                background: 'var(--expense-soft)',
                color: 'var(--expense)',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.83rem',
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          {info && (
            <div
              style={{
                background: 'var(--income-soft)',
                color: 'var(--income)',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.83rem',
                fontWeight: 600,
              }}
            >
              {info}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? 'Conectando...'
              : mode === 'login'
              ? 'Entrar no Gestor do Casal'
              : 'Criar Acesso'}
          </button>
        </form>
      </div>
    </div>
  );
};
