'use client';

import { useId, useState, type FormEvent } from 'react';
import { formText, type FormText, type Locale } from '@/content/i18n';

const TYPES = ['Web app', 'Mobile app', 'AI feature', 'Something else'] as const;

type Errors = Partial<Record<'name' | 'email' | 'message', string>>;
type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'mailto'; href: string } | { kind: 'failed'; reason: string };

function validate(data: { name: string; email: string; message: string }, t: FormText): Errors {
  const e: Errors = {};
  if (!data.name.trim()) e.name = t.errName;
  if (!data.email.trim()) e.email = t.errEmail;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) e.email = t.errEmailDomain;
  if (data.message.trim().length < 20) e.message = t.errMessage;
  return e;
}

/** `locale` translates what the visitor reads; the project type, and anything sent to the API, stays in English. */
export default function ContactForm({ email, locale }: { email: string; locale: Locale }) {
  const t = formText[locale];
  const id = useId();
  const [values, setValues] = useState({ name: '', email: '', budget: '', message: '', company: '' });
  const [type, setType] = useState<(typeof TYPES)[number]>('Web app');
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [state, setState] = useState<State>({ kind: 'idle' });

  const set = (key: keyof typeof values, value: string): void => {
    const next = { ...values, [key]: value };
    setValues(next);
    // Once a field has shown an error, re-validate it on every change.
    if (errors[key as keyof Errors]) setErrors(prev => ({ ...prev, [key]: validate(next, t)[key as keyof Errors] }));
  };

  const blur = (key: keyof Errors): void => {
    setTouched(prev => ({ ...prev, [key]: true }));
    setErrors(prev => ({ ...prev, [key]: validate(values, t)[key] }));
  };

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const found = validate(values, t);
    setErrors(found);
    setTouched({ name: true, email: true, message: true });
    const first = (Object.keys(found) as (keyof Errors)[])[0];
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    setState({ kind: 'sending' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, type })
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; fallback?: string };
      if (body.fallback === 'mailto') {
        // Mail service missing or refusing: open the visitor's email app with the message filled in.
        const text = `${values.message}\n\n—\n${values.name} <${values.email}>\nType: ${type}\nBudget: ${values.budget || 'not given'}`;
        const href = `mailto:${email}?subject=${encodeURIComponent(`New ${type} inquiry from ${values.name}`)}&body=${encodeURIComponent(text)}`;
        setState({ kind: 'mailto', href });
        window.location.href = href;
        return;
      }
      if (!res.ok) throw new Error(body.error ?? `The server answered ${res.status}.`);
      setState({ kind: 'sent' });
    } catch (err) {
      setState({ kind: 'failed', reason: err instanceof Error ? err.message : 'The message service did not respond.' });
    }
  };

  const mail = (
    <a href={`mailto:${email}`} className="underline-link text-text" dir="ltr">
      {email}
    </a>
  );

  if (state.kind === 'mailto') {
    return (
      <div role="status" className="grid content-start gap-4 rounded-[20px] border border-line bg-surface p-8">
        <h2 className="t-h2">{t.almostTitle}</h2>
        <p className="text-text-2">
          {t.almostText} {mail}
        </p>
        <a href={state.href} className="btn btn-ghost w-fit">
          {t.retry}
        </a>
      </div>
    );
  }

  if (state.kind === 'sent') {
    return (
      <div role="status" className="grid content-start gap-4 rounded-[20px] border border-line bg-surface p-8">
        <p className="label text-ok">✓ 200</p>
        <h2 className="t-h1">{t.sentTitle}</h2>
        <p className="t-lead">{t.sentText(values.name.trim().split(' ')[0])}</p>
      </div>
    );
  }

  const field = (key: 'name' | 'email', label: string, inputType: string, placeholder: string, autoComplete: string) => {
    const err = touched[key] ? errors[key] : undefined;
    return (
      <div className="grid gap-1">
        <label htmlFor={`${id}-${key}`} className="label">
          {label}
        </label>
        <input
          id={`${id}-${key}`}
          type={inputType}
          autoComplete={autoComplete}
          value={values[key]}
          onChange={e => set(key, e.target.value)}
          onBlur={() => blur(key)}
          placeholder={placeholder}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${id}-${key}-err` : undefined}
          dir={key === 'email' ? 'ltr' : undefined}
          className="field-input"
        />
        {err ? (
          <p id={`${id}-${key}-err`} className="pt-1 text-sm text-err">
            {err}
          </p>
        ) : null}
      </div>
    );
  };

  const messageErr = touched.message ? errors.message : undefined;
  const sending = state.kind === 'sending';

  return (
    <form noValidate onSubmit={submit} className="relative grid content-start gap-9" aria-busy={sending}>
      <div className="grid gap-9 sm:grid-cols-2">
        {field('name', t.name, 'text', t.namePlaceholder, 'name')}
        {field('email', t.email, 'email', 'you@company.com', 'email')}
      </div>

      <fieldset className="grid gap-3">
        <legend className="label mb-3">{t.typeLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map(option => (
            <label
              key={option}
              className={`inline-flex h-11 cursor-pointer items-center rounded-full border px-5 text-[.95rem] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ember ${
                type === option ? 'border-ember bg-ember text-[#0b0705]' : 'border-line-2 text-text-2 hover:border-text hover:text-text'
              }`}
            >
              <input type="radio" name="type" value={option} checked={type === option} onChange={() => setType(option)} className="sr-only" />
              {t.types[option]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-1">
        <label htmlFor={`${id}-budget`} className="label">
          {t.budget} <span className="normal-case tracking-normal">{t.optional}</span>
        </label>
        <input id={`${id}-budget`} value={values.budget} onChange={e => set('budget', e.target.value)} placeholder={t.budgetPlaceholder} className="field-input" />
      </div>

      <div className="grid gap-1">
        <label htmlFor={`${id}-message`} className="label">
          {t.message}
        </label>
        <textarea
          id={`${id}-message`}
          rows={5}
          value={values.message}
          onChange={e => set('message', e.target.value)}
          onBlur={() => blur('message')}
          placeholder={t.messagePlaceholder}
          aria-invalid={messageErr ? true : undefined}
          aria-describedby={messageErr ? `${id}-message-err` : `${id}-message-help`}
          className="field-input resize-y"
        />
        {messageErr ? (
          <p id={`${id}-message-err`} className="pt-1 text-sm text-err">
            {messageErr}
          </p>
        ) : (
          <p id={`${id}-message-help`} className="pt-1 text-sm text-text-3">
            {t.messageHelp}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from people, filled by bots. Pushed off the start side so right-to-left pages do not widen. */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} tabIndex={-1} autoComplete="off" value={values.company} onChange={e => set('company', e.target.value)} />
      </div>

      {state.kind === 'failed' ? (
        <div role="alert" className="grid gap-1.5 rounded-2xl border border-err/50 bg-err/10 p-5">
          <p className="font-medium">{t.failedTitle}</p>
          <p className="text-sm text-text-2">
            {state.reason} {t.failedText} {mail}
          </p>
        </div>
      ) : null}

      <div>
        <button type="submit" disabled={sending} className="btn btn-primary min-w-[200px]">
          {sending ? t.sending : state.kind === 'failed' ? t.retry : t.send}
          {sending ? null : (
            <span aria-hidden="true" className="arrow">
              →
            </span>
          )}
        </button>
      </div>
    </form>
  );
}
