import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIAS, ORDEM_CATEGORIAS, autorDe, minutosLeitura, dataCurta, type Categoria } from '../config/comunidade';

export type Post = CollectionEntry<'blog'>;

export const POR_PAGINA_INICIO = 10;
export const POR_PAGINA = 9;

export async function postsOrdenados(): Promise<Post[]> {
  const posts = await getCollection('blog');
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function totalPaginas(total: number): number {
  if (total <= POR_PAGINA_INICIO) return 1;
  return 1 + Math.ceil((total - POR_PAGINA_INICIO) / POR_PAGINA);
}

export function postsDaPagina(posts: Post[], pagina: number): Post[] {
  if (pagina === 1) return posts.slice(0, POR_PAGINA_INICIO);
  const inicio = POR_PAGINA_INICIO + (pagina - 2) * POR_PAGINA;
  return posts.slice(inicio, inicio + POR_PAGINA);
}

export function hrefPagina(pagina: number): string {
  return pagina === 1 ? '/' : `/pagina/${pagina}/`;
}

export function metaDoPost(post: Post): string {
  return `${autorDe(post.data.author).nome} · ${dataCurta(post.data.date)} · ${minutosLeitura(post.body)} min`;
}

export function nomeCategoria(c: Categoria): string {
  return CATEGORIAS[c].nome;
}

export function contagemPorCategoria(posts: Post[]) {
  return ORDEM_CATEGORIAS.map((c) => ({
    id: c,
    nome: CATEGORIAS[c].nome,
    total: posts.filter((p) => p.data.category === c).length,
  })).filter((c) => c.total > 0);
}
