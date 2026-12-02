import { Eye, EyeOff, Feather } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { pb } from '@/api/pocketbase';
import { MockToggle } from '@/components/layout/MockToggle';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorNote } from '@/components/ui/ErrorNote';
import { Field, Input } from '@/components/ui/field';
import { getMockMode } from '@/lib/mockState';

const MIN_PASSWORD = 8;

export function Login() {
  const navigate = useNavigate();
  const isMock = getMockMode();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState(isMock ? 'demo@scribator.test' : '');
  const [password, setPassword] = useState(isMock ? 'demo-password-1234' : '');
  const [passwordConfirm, setPasswordConfirm] = useState(isMock ? 'demo-password-1234' : '');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const signup = mode === 'signup';

  const switchMode = () => {
    setMode(signup ? 'login' : 'signup');
    setError(null);
    setPassword('');
    setPasswordConfirm('');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (signup) {
      if (password.length < MIN_PASSWORD) {
        setError(`Le mot de passe doit faire au moins ${MIN_PASSWORD} caractères.`);
        return;
      }
      if (password !== passwordConfirm) {
        setError('Les deux mots de passe ne correspondent pas.');
        return;
      }
    }

    setBusy(true);
    try {
      if (signup) {
        await pb.collection('users').create({ email, password, passwordConfirm });
      }
      await pb.collection('users').authWithPassword(email, password);
      navigate('/');
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (signup && status === 400) {
        setError('Cet e-mail est déjà utilisé, ou le mot de passe est refusé.');
      } else if (signup) {
        setError("La création du compte a échoué. Réessayez dans un instant.");
      } else {
        setError('Identifiants incorrects.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col p-4">
      <div className="flex justify-end">
        <MockToggle />
      </div>
      <div className="flex flex-1 items-center justify-center py-4">
        <Card className="w-full max-w-sm space-y-5">
        <div className="text-center">
          <Feather className="mx-auto text-accent" />
          <h1 className="mt-2 font-serif text-2xl font-semibold">Scribator</h1>
          <p className="text-sm text-muted">
            {isMock ? 'Accès Démo / Mock activé' : signup ? 'Créer un compte' : 'Espace auteur'}
          </p>
        </div>
        <form onSubmit={(e) => void submit(e)} className="space-y-4">
          <Field label="E-mail">
            <Input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Mot de passe" hint={signup ? `${MIN_PASSWORD} caractères minimum.` : undefined}>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                autoComplete={signup ? 'new-password' : 'current-password'}
                required
                className="pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted hover:bg-accent-soft/60 hover:text-ink"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>
          {signup && (
            <Field label="Confirmation du mot de passe">
              <Input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
              />
            </Field>
          )}
          {isMock && (
            <p className="text-xs text-muted">
              Identifiants démo pré-remplis pour tester l'interface. Cliquez directement sur Se connecter.
            </p>
          )}
          <ErrorNote error={error} />
          <Button type="submit" className="w-full" loading={busy}>
            {signup ? 'Créer mon compte' : 'Se connecter'}
          </Button>
        </form>
        <p className="text-center text-sm text-muted">
          {signup ? 'Déjà un compte ?' : 'Pas encore de compte ?'}{' '}
          <button
            type="button"
            onClick={switchMode}
            className="cursor-pointer font-medium text-accent underline-offset-2 hover:underline"
          >
            {signup ? 'Se connecter' : 'Créer un compte'}
          </button>
        </p>
      </Card>
      </div>
    </div>
  );
}
