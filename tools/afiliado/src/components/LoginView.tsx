import { useState } from 'react';

/** Tela de entrada: o mesmo login do painel do ssite (telefone ou usuário + senha). */
export function LoginView({ onDone }: { onDone: () => void }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setError(null);
    if (!login.trim() || !password) {
      setError('Preencha o telefone (ou usuário) e a senha.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: login.trim(), password }),
      });
      const out = (await res.json().catch(() => ({}))) as { error?: string; erro?: string };
      if (!res.ok) throw new Error(out.error || out.erro || 'Telefone ou senha incorretos.');
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível entrar.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-5" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <form onSubmit={submit} className="surface-card w-full max-w-sm space-y-4 rounded-2xl p-6">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ backgroundColor: 'var(--accent-soft)' }}>🔗</div>
          <h1 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>Entre para ver seus links</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Use o mesmo login do painel do ssite. Assim seus links ficam iguais no computador e no celular.
          </p>
        </div>
        <div>
          <label htmlFor="lg-login" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Telefone ou usuário</label>
          <input id="lg-login" autoComplete="username" value={login} onChange={(e) => setLogin(e.target.value)} placeholder="(67) 99999-9999" className="input-field h-11 w-full rounded-xl px-3 text-sm" />
        </div>
        <div>
          <label htmlFor="lg-pass" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Senha</label>
          <input id="lg-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field h-11 w-full rounded-xl px-3 text-sm" />
        </div>
        {error && (
          <p role="alert" className="rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger-text)', border: '1px solid var(--danger-border)' }}>{error}</p>
        )}
        <button type="submit" disabled={busy} className="btn-primary h-11 w-full rounded-xl text-sm font-semibold">{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </main>
  );
}
