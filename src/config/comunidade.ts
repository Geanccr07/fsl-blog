export { MEMBROS, AVATARES_CTA, MIN_POSTS_INDEXAR_CATEGORIA } from './membros.mjs';

export const WEBHOOK_CADASTRO = 'https://n8n.firststeplab.com.br/webhook/868ba4e8-59ca-4000-9863-0b2c2c47c9e5';

export const TURNSTILE_SITE_KEY = '0x4AAAAAAG9BNS9285ZurrW4';

export const TURNSTILE_SITE_KEY_TESTE = '1x00000000000000000000AA';

export const GRUPO_WHATSAPP = 'https://chat.whatsapp.com/BmccVqv9Ka9B1QPeYMJPIX';

export const MAIS_LIDOS = [
  'posso-desistir-da-proposta',
  'entrevista-com-rh-x-entrevista-com-gestor',
  'primeiros-90-dias-novo-emprego',
  'como-negociar-salario-na-entrevista',
];

export const ORIGENS = ['LinkedIn', 'Instagram', 'Blog', 'Indicação de amigos', 'Outro'];

export const MOMENTOS = [
  'Estou organizando currículo e LinkedIn',
  'Estou procurando vagas e me candidatando',
  'Estou participando de processos seletivos',
  'Estou me preparando para entrevistas',
  'Já estou empregado, mas quero acelerar a carreira',
];

export type Categoria = 'curriculo' | 'linkedin' | 'candidatura' | 'entrevista' | 'carreira';

export const CATEGORIAS: Record<Categoria, { nome: string; titulo: string; descricao: string }> = {
  candidatura: {
    nome: 'Candidatura',
    titulo: 'Candidatura e processo seletivo: como ser chamado',
    descricao: 'Onde encontrar vagas, quantas candidaturas mandar e o que fazer quando o processo seletivo não dá retorno.',
  },
  entrevista: {
    nome: 'Entrevista',
    titulo: 'Entrevista de emprego: como se preparar e o que responder',
    descricao: 'Perguntas comportamentais, pretensão salarial, entrevista com RH e com gestor, e como falar de você sem decorar roteiro.',
  },
  linkedin: {
    nome: 'LinkedIn',
    titulo: 'LinkedIn: perfil, networking e recomendações',
    descricao: 'Como montar um perfil que recrutadores encontram, fazer networking e pedir recomendação do jeito certo.',
  },
  curriculo: {
    nome: 'Currículo',
    titulo: 'Currículo: como fazer o seu, com ou sem experiência',
    descricao: 'O que colocar no currículo, como escrever cada parte e os erros que eliminam candidatos na triagem.',
  },
  carreira: {
    nome: 'Carreira',
    titulo: 'Carreira: proposta, contrato e primeiros meses no emprego',
    descricao: 'O que fazer depois do sim: aceitar ou desistir da proposta e como começar bem no emprego novo.',
  },
};

export const ORDEM_CATEGORIAS: Categoria[] = ['candidatura', 'entrevista', 'linkedin', 'curriculo', 'carreira'];

export type Autor = { nome: string; cargo: string; avatar: string; bio: string; linkedin: string };

export const AUTORES: Record<string, Autor> = {
  'Gean Carlos': {
    nome: 'Gean Carlos',
    cargo: 'Cofundador, Growth e CRM',
    avatar: '/gean.webp',
    bio: 'Gean Carlos é Analista de Growth e cofundador da First Step Lab. Escreve sobre LinkedIn, currículo, entrevistas e estratégia de candidatura.',
    linkedin: 'https://www.linkedin.com/in/gean-carlos-ribeiro/',
  },
  'Priscila Lima': {
    nome: 'Priscila Lima',
    cargo: 'Especialista em carreira e recolocação',
    avatar: '/priscila.webp',
    bio: 'Priscila Lima é especialista em carreira e recolocação, fundadora da GPL Consultoria de RH e formada pelo programa Gupy Experts. Com mais de 5 anos de atuação, ajuda profissionais a se posicionarem estrategicamente para conquistar novas oportunidades, com mais de 90% dos clientes recolocados no mercado de trabalho.',
    linkedin: 'https://www.linkedin.com/in/admrh-gislaine-priscila-lima/',
  },
  'Samara Souza': {
    nome: 'Samara Souza',
    cargo: 'Headhunter e consultora de carreira',
    avatar: '/samara.webp',
    bio: 'Samara Souza é headhunter e consultora de carreira e RH, sócia da PS RH Consultoria, com foco em recrutamento e seleção e assessoria de recolocação profissional. É formada em Gestão de Recursos Humanos, pós-graduada em Gestão de RH com ênfase em Treinamento e Desenvolvimento, e é a profissional de RH mais seguida no LinkedIn do Ceará.',
    linkedin: 'https://www.linkedin.com/in/samarasouzarh/',
  },
  'Isabel Costa': {
    nome: 'Isabel Costa',
    cargo: 'Executiva de RH, Cultura e ESG',
    avatar: '/isabel.webp',
    bio: 'Isabel Costa é executiva e consultora sênior com mais de 20 anos de experiência em Recursos Humanos, Cultura Organizacional e ESG, psicóloga pela UNESP e coautora do livro Liderança Humanizada. Já liderou programas que impactaram mais de 700 mil pessoas e mobilizou mais de R$ 65 milhões em investimentos sociais, unindo visão estratégica e olhar humano em decisões de liderança e contratação.',
    linkedin: 'https://www.linkedin.com/in/isabel-costa-esg/',
  },
  'Kátia Azevedo': {
    nome: 'Kátia Azevedo',
    cargo: 'Estrategista de marketing e comunicação',
    avatar: '/katia.webp',
    bio: 'Kátia Azevedo é estrategista de marketing e comunicação, com mais de 12 anos de experiência em storytelling, branding e produção de conteúdo multiplataforma, ajudando marcas e profissionais a comunicarem seu valor real.',
    linkedin: 'https://www.linkedin.com/company/domine-as-regras/',
  },
};

export function autorDe(nome?: string): Autor {
  return AUTORES[nome ?? ''] ?? AUTORES['Gean Carlos'];
}

export function minutosLeitura(corpo = ''): number {
  return Math.max(1, Math.ceil(corpo.split(/\s+/).length / 200));
}

export function dataCurta(data: Date): string {
  return data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).replace('.', '').replace(' de ', ' ');
}
