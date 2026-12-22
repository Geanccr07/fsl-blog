import { WEBHOOK_CADASTRO } from '../config/comunidade';
import { carregarTurnstile, obterTokenTurnstile } from './turnstile';

type Camada = Record<string, unknown>;
const w = window as unknown as { dataLayer: Camada[] };
w.dataLayer = w.dataLayer || [];
const registrar = (dados: Camada) => w.dataLayer.push(dados);

const campanha = document.body.dataset.campanha || 'blog';
let posicaoCta = 'desconhecida';

const janela = document.getElementById('janelaComunidade') as HTMLDialogElement | null;
const passoForm = document.getElementById('janelaForm');
const passoOk = document.getElementById('janelaOk');

function mostrarPasso(ok: boolean) {
  if (passoForm) passoForm.hidden = ok;
  if (passoOk) passoOk.hidden = !ok;
}

function abrirJanela(posicao: string) {
  posicaoCta = posicao;
  registrar({ event: 'cta_comunidade_click', cta_posicao: posicao, page_campaign: campanha });
  if (!janela || typeof janela.showModal !== 'function') {
    window.location.href = 'https://firststeplab.com.br/#leadForm';
    return;
  }
  mostrarPasso(false);
  janela.showModal();
}

function mostrarSucesso() {
  if (!janela || typeof janela.showModal !== 'function') return;
  mostrarPasso(true);
  if (!janela.open) janela.showModal();
  document.getElementById('janelaGrupo')?.focus();
}

function fecharJanela() {
  janela?.close();
}

document.addEventListener('click', (e) => {
  const alvo = e.target as HTMLElement | null;
  const abrir = alvo?.closest<HTMLElement>('[data-abrir-comunidade]');
  if (abrir) {
    e.preventDefault();
    abrirJanela(abrir.dataset.cta || 'desconhecida');
    return;
  }
  if (alvo?.closest('[data-fechar-janela]')) fecharJanela();
});

janela?.addEventListener('click', (e) => {
  if (e.target === janela) fecharJanela();
});

janela?.addEventListener('close', () => {
  if (passoOk && !passoOk.hidden) mostrarPasso(false);
});

const apenasNumeros = (v: string) => v.replace(/\D/g, '');

function mascarar(campo: HTMLInputElement) {
  let v = apenasNumeros(campo.value).slice(0, 11);
  if (v.length > 10) v = v.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
  else if (v.length > 6) v = v.replace(/^(\d{2})(\d{4,5})(\d{0,4}).*/, '($1) $2-$3');
  else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
  else if (v.length > 0) v = v.replace(/^(\d*)/, '($1');
  campo.value = v;
}

function prepararForm(form: HTMLFormElement) {
  const erro = form.querySelector<HTMLElement>('.form-erro');
  const enviar = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const textoBotao = enviar?.textContent || 'Entrar na comunidade';
  const ctaFixo = form.dataset.cta;
  const campo = (nome: string) => form.elements.namedItem(nome) as HTMLInputElement | HTMLSelectElement;
  const posicao = () => ctaFixo || posicaoCta;

  const whatsapp = campo('whatsapp') as HTMLInputElement;
  whatsapp.addEventListener('input', () => mascarar(whatsapp));

  form.addEventListener('focusin', () => carregarTurnstile().catch(() => {}), { once: true });

  let iniciado = false;
  form.addEventListener('input', () => {
    if (iniciado) return;
    iniciado = true;
    registrar({ event: 'form_start', form_name: 'blog', cta_posicao: posicao() });
  });

  const mostrarErro = (alvo: HTMLElement, mensagem: string) => {
    form.querySelectorAll('.campo-erro').forEach((c) => c.classList.remove('campo-erro'));
    alvo.closest('label')?.classList.add('campo-erro');
    if (erro) {
      erro.textContent = mensagem;
      erro.hidden = false;
    }
    alvo.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nome = campo('nome').value.trim();
    const email = campo('email').value.trim();
    const numero = apenasNumeros(campo('whatsapp').value);
    const origem = campo('origem').value;
    const momento = campo('momento').value;

    if (!nome) return mostrarErro(campo('nome'), 'Informe seu nome.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return mostrarErro(campo('email'), 'Informe um e-mail válido.');
    if (numero.length !== 11) return mostrarErro(campo('whatsapp'), 'Digite um WhatsApp válido com DDD.');
    if (!origem) return mostrarErro(campo('origem'), 'Conte pra gente como nos conheceu.');
    if (!momento) return mostrarErro(campo('momento'), 'Selecione seu momento profissional.');
    if (erro) erro.hidden = true;
    form.querySelectorAll('.campo-erro').forEach((c) => c.classList.remove('campo-erro'));

    if (campo('empresa').value) {
      form.reset();
      mostrarSucesso();
      return;
    }

    if (enviar) {
      enviar.disabled = true;
      enviar.textContent = 'Enviando...';
    }

    let turnstile_token: string;
    try {
      turnstile_token = await obterTokenTurnstile(form, enviar);
    } catch {
      if (enviar) {
        enviar.disabled = false;
        enviar.textContent = textoBotao;
      }
      if (erro) {
        erro.textContent = 'Não conseguimos confirmar o envio. Atualize a página e tente de novo.';
        erro.hidden = false;
      }
      return;
    }

    const url = new URLSearchParams(window.location.search);
    registrar({ event: 'form_submit', form_name: 'blog', cta_posicao: posicao() });

    try {
      await fetch(WEBHOOK_CADASTRO, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          email,
          whatsapp: numero,
          onde_nos_conheceu: origem,
          momento_profissional: momento,
          utm_source: url.get('utm_source') || 'blog',
          utm_medium: url.get('utm_medium') || `cta-${posicao()}`,
          utm_campaign: url.get('utm_campaign') || campanha,
          referer: window.location.origin + window.location.pathname,
          turnstile_token,
        }),
      });
    } catch (falha) {
      console.error('Erro no envio do formulário', falha);
    }

    if (enviar) {
      enviar.disabled = false;
      enviar.textContent = textoBotao;
    }
    form.reset();
    iniciado = false;
    mostrarSucesso();
  });
}

document.querySelectorAll<HTMLFormElement>('form.form-comunidade').forEach(prepararForm);

const barra = document.getElementById('barraComunidade');
const faixa = document.getElementById('faixaComunidade');
const CHAVE_BARRA = 'fsl_barra_fechada';
let faixaVisivel = false;
let barraFechada = false;
try { barraFechada = sessionStorage.getItem(CHAVE_BARRA) === '1'; } catch { barraFechada = false; }

function atualizarBarra() {
  if (!barra) return;
  const mostrar = !barraFechada && !faixaVisivel && window.scrollY > 700;
  barra.hidden = !mostrar;
  document.body.classList.toggle('com-barra', mostrar);
}

if (barra) {
  if (faixa && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entrada]) => {
      faixaVisivel = entrada.isIntersecting;
      atualizarBarra();
    }).observe(faixa);
  }
  document.getElementById('barraFechar')?.addEventListener('click', () => {
    barraFechada = true;
    try { sessionStorage.setItem(CHAVE_BARRA, '1'); } catch { barraFechada = true; }
    atualizarBarra();
  });
}

const barraLeitura = document.getElementById('reading-bar');
const artigo = document.querySelector<HTMLElement>('.artigo-corpo');

function aoRolar() {
  atualizarBarra();
  if (barraLeitura && artigo) {
    const inicio = artigo.getBoundingClientRect().top + window.scrollY;
    const total = artigo.offsetHeight - window.innerHeight;
    const feito = total > 0 ? ((window.scrollY - inicio) / total) * 100 : 0;
    barraLeitura.style.width = `${Math.min(100, Math.max(0, feito))}%`;
  }
}
window.addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

const linksIndice = Array.from(document.querySelectorAll<HTMLAnchorElement>('.indice a'));
if (linksIndice.length && 'IntersectionObserver' in window) {
  const porId = new Map(linksIndice.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const link = porId.get(entrada.target.id);
        if (!link) return;
        linksIndice.forEach((a) => a.classList.toggle('ativo', a === link));
      });
    },
    { rootMargin: '0px 0px -70% 0px' }
  );
  document.querySelectorAll('.artigo-corpo h2[id]').forEach((h) => observador.observe(h));
}

document.getElementById('theme-toggle')?.addEventListener('click', () => {
  const escuro = document.documentElement.classList.toggle('dark');
  try { localStorage.setItem('theme', escuro ? 'dark' : 'light'); } catch { return; }
});

const audio = document.getElementById('blog-audio') as HTMLAudioElement | null;
const botaoAudio = document.getElementById('btn-listen');
const textoAudio = document.getElementById('audio-text');

if (audio && botaoAudio && textoAudio) {
  const tempo = (s: number) => {
    if (isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  };
  const titulo = document.title;
  const marcos: Record<number, boolean> = { 25: false, 50: false, 75: false, 90: false };
  let comecou = false;

  botaoAudio.addEventListener('click', () => {
    if (audio.paused) {
      audio.play();
      botaoAudio.classList.add('tocando');
      textoAudio.textContent = `Pausar • ${tempo(audio.currentTime)} / ${tempo(audio.duration)}`;
      if (!comecou) {
        registrar({ event: 'audio_start', audio_title: titulo, audio_url: audio.src });
        comecou = true;
      }
    } else {
      audio.pause();
      botaoAudio.classList.remove('tocando');
      textoAudio.textContent = `Continuar • ${tempo(audio.currentTime)} / ${tempo(audio.duration)}`;
    }
  });

  audio.addEventListener('ended', () => {
    botaoAudio.classList.remove('tocando');
    textoAudio.textContent = 'Ouvir novamente';
    registrar({ event: 'audio_progress', audio_title: titulo, audio_percent: 100 });
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration || isNaN(audio.duration)) return;
    if (!audio.paused) textoAudio.textContent = `Pausar • ${tempo(audio.currentTime)} / ${tempo(audio.duration)}`;
    const pct = Math.floor((audio.currentTime / audio.duration) * 100);
    [25, 50, 75, 90].forEach((m) => {
      if (pct >= m && !marcos[m]) {
        marcos[m] = true;
        registrar({ event: 'audio_progress', audio_title: titulo, audio_percent: m });
      }
    });
  });
}
