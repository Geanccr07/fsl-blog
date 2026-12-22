import { TURNSTILE_SITE_KEY, TURNSTILE_SITE_KEY_TESTE } from '../config/comunidade';

type Turnstile = {
  render: (alvo: HTMLElement, opcoes: Record<string, unknown>) => string | undefined;
  remove: (id: string) => void;
};
const w = window as unknown as { turnstile?: Turnstile };

const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
let script: Promise<void> | null = null;

export function carregarTurnstile(): Promise<void> {
  if (w.turnstile) return Promise.resolve();
  if (!script) {
    script = new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      tag.async = true;
      tag.onload = () => (w.turnstile ? resolve() : reject(new Error('turnstile')));
      tag.onerror = () => {
        script = null;
        tag.remove();
        reject(new Error('turnstile'));
      };
      document.head.appendChild(tag);
    });
  }
  return script;
}

export async function obterTokenTurnstile(form: HTMLFormElement, antesDe: HTMLElement | null): Promise<string> {
  await carregarTurnstile();
  const escuro = form.classList.contains('form-faixa') || document.documentElement.classList.contains('dark');
  const caixa = document.createElement('div');
  caixa.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  form.insertBefore(caixa, antesDe);
  let id: string | undefined;
  let limite: number | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      const falhar = () => {
        reject(new Error('turnstile'));
        return true;
      };
      limite = window.setTimeout(falhar, 120000);
      id = w.turnstile!.render(caixa, {
        sitekey: local ? TURNSTILE_SITE_KEY_TESTE : TURNSTILE_SITE_KEY,
        action: 'blog',
        theme: escuro ? 'dark' : 'light',
        language: 'pt-br',
        size: (antesDe?.offsetWidth ?? 300) < 300 ? 'compact' : 'flexible',
        appearance: 'interaction-only',
        retry: 'never',
        callback: resolve,
        'error-callback': falhar,
        'timeout-callback': falhar,
        'unsupported-callback': falhar,
        'before-interactive-callback': () => {
          caixa.style.cssText = 'grid-column:1/-1';
          caixa.scrollIntoView({ behavior: 'smooth', block: 'center' });
        },
      });
    });
  } finally {
    window.clearTimeout(limite);
    if (id) w.turnstile?.remove(id);
    caixa.remove();
  }
}
