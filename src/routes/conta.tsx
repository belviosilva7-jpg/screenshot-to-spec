import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Shell, PageHeading, metadata } from '@/components/footscope/shell';
import { useSession } from '@/components/footscope/session';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { LogOut, Save, ShieldCheck } from 'lucide-react';

export const Route = createFileRoute('/conta')({
  head: () => metadata('A minha conta', 'Acesso por código e perfil pessoal FootScope.'),
  component: Account,
});

function Account() {
  const { user, loading } = useSession();
  const query = useQueryClient();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [name, setName] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function sendCode(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true, data: { display_name: name } },
      });
      if (error) throw error;
      setStep('code');
      setMessage('Enviámos um código de acesso para o teu email. Introduz o código recebido.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível enviar o código.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.verifyOtp({ email, token: token.trim(), type: 'email' });
      if (error) throw error;
      setMessage('Sessão iniciada com sucesso.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Código inválido ou expirado.');
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from('profiles').update({ display_name: name }).eq('id', user.id);
    setMessage(error ? error.message : 'Perfil guardado.');
    setBusy(false);
  }

  async function logout() {
    await query.cancelQueries();
    query.clear();
    await supabase.auth.signOut();
    await navigate({ to: '/conta', replace: true });
  }

  return <Shell>
    <PageHeading eyebrow="O SEU ESPAÇO" title={user ? 'A minha conta' : 'Entrar no FootScope'} description={user ? 'O teu perfil e os teus palpites guardados.' : 'Acede com um código temporário. Não precisas de palavra-passe.'} />
    <section className="auth-layout">
      {loading ? <p>A verificar a sessão…</p> : user ? <>
        <form className="auth-form" onSubmit={saveProfile}>
          <label>Nome de apresentação<input value={name} onChange={event => setName(event.target.value)} maxLength={80} /></label>
          <p className="text-muted-foreground">{user.email}</p>
          <Button disabled={busy} type="submit"><Save />Guardar perfil</Button>
        </form>
        <Button variant="outline" className="mt-5" onClick={() => void logout()}><LogOut />Terminar sessão</Button>
      </> : step === 'email' ? <form className="auth-form" onSubmit={sendCode}>
        <label>Nome (opcional)<input value={name} onChange={event => setName(event.target.value)} maxLength={80} /></label>
        <label>Email<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></label>
        <Button disabled={busy} type="submit">{busy ? 'A enviar…' : 'Enviar código de acesso'}</Button>
        <p className="text-muted-foreground">O código é enviado pelo Supabase para o teu email. Não usamos palavra-passe.</p>
      </form> : <form className="auth-form" onSubmit={verifyCode}>
        <label>Código recebido<input inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={8} value={token} onChange={event => setToken(event.target.value)} /></label>
        <Button disabled={busy} type="submit">{busy ? 'A verificar…' : 'Confirmar código'}</Button>
        <Button type="button" variant="ghost" onClick={() => { setStep('email'); setToken(''); setMessage(''); }}>Usar outro email</Button>
      </form>}
      {message && <p role="status" className="auth-message">{message}</p>}
      <div className="mt-6 flex items-start gap-2 text-sm text-muted-foreground"><ShieldCheck size={18} />Os teus boletins são privados e não envolvem dinheiro real.</div>
    </section>
  </Shell>;
}
