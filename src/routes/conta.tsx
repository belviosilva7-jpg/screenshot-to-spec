import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Shell, PageHeading, metadata } from '@/components/footscope/shell';
import { useSession } from '@/components/footscope/session';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { LogOut, Save, ShieldCheck } from 'lucide-react';

export const Route = createFileRoute('/conta')({
  head: () => metadata('A minha conta', 'Acesso por número de telefone e senha.'),
  component: Account,
});

function Account() {
  const { user, loading } = useSession();
  const query = useQueryClient();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function authenticate(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const normalizedPhone = phone.replace(/[\\s()-]/g, '');
    try {
      if (!/^\\+[1-9]\\d{7,14}$/.test(normalizedPhone)) {
        throw new Error('Introduz o número com indicativo do país, por exemplo +244923000000.');
      }
      if (password.length < 8) {
        throw new Error('A senha deve ter pelo menos 8 caracteres.');
      }

      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          phone: normalizedPhone,
          password,
          options: { data: { display_name: name.trim() } },
        });
        if (error) throw error;
        if (!data.session) {
          setMessage('A conta foi criada, mas o Supabase ainda exige confirmação do telefone. Desativa a confirmação de telefone nas definições de autenticação para permitir entrada sem código.');
          return;
        }
        setMessage('Conta criada e sessão iniciada.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          phone: normalizedPhone,
          password,
        });
        if (error) throw error;
        setMessage('Sessão iniciada com sucesso.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível autenticar.');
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
    <PageHeading
      eyebrow="O SEU ESPAÇO"
      title={user ? 'A minha conta' : 'Entrar no FootScope'}
      description={user ? 'O teu perfil e os teus palpites guardados.' : 'Entra ou cria uma conta com número de telefone e senha, sem código de confirmação.'}
    />
    <section className="auth-layout">
      {loading ? <p>A verificar a sessão…</p> : user ? <>
        <form className="auth-form" onSubmit={saveProfile}>
          <label>Nome de apresentação<input value={name} onChange={event => setName(event.target.value)} maxLength={80} /></label>
          <p className="text-muted-foreground">{user.phone || user.email}</p>
          <Button disabled={busy} type="submit"><Save />Guardar perfil</Button>
        </form>
        <Button variant="outline" className="mt-5" onClick={() => void logout()}><LogOut />Terminar sessão</Button>
      </> : <form className="auth-form" onSubmit={authenticate}>
        <div className="flex gap-2">
          <Button type="button" variant={mode === 'login' ? 'default' : 'outline'} onClick={() => { setMode('login'); setMessage(''); }}>
            Entrar
          </Button>
          <Button type="button" variant={mode === 'signup' ? 'default' : 'outline'} onClick={() => { setMode('signup'); setMessage(''); }}>
            Criar conta
          </Button>
        </div>
        {mode === 'signup' && <label>Nome (opcional)<input value={name} onChange={event => setName(event.target.value)} maxLength={80} autoComplete="name" /></label>}
        <label>Número de telefone
          <input type="tel" inputMode="tel" autoComplete="tel" placeholder="+244923000000" required value={phone} onChange={event => setPhone(event.target.value)} />
        </label>
        <label>Senha
          <input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={event => setPassword(event.target.value)} />
        </label>
        <Button disabled={busy} type="submit">
          {busy ? 'A processar…' : mode === 'login' ? 'Entrar na conta' : 'Criar conta'}
        </Button>
        <p className="text-muted-foreground">
          Usa o número com indicativo internacional (ex.: +244). Não pedimos código por SMS ou email. A confirmação de telefone também tem de estar desativada nas definições do Supabase.
        </p>
      </form>}
      {message && <p role="status" className="auth-message">{message}</p>}
      <div className="mt-6 flex items-start gap-2 text-sm text-muted-foreground"><ShieldCheck size={18} />Os teus boletins são privados e não envolvem dinheiro real.</div>
    </section>
  </Shell>;
}
