const POSICAO_H2 = 3;

const el = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });
const txt = (value) => ({ type: 'text', value });

function bloco({ membros, avatares }) {
  const fotos = avatares.map((src) =>
    el('img', { src, alt: '', width: 44, height: 44, loading: 'lazy', className: ['cta-meio-foto'] })
  );
  return el('aside', { className: ['cta-meio'], ariaLabel: 'Comunidade gratuita' }, [
    el('div', { className: ['cta-meio-texto'] }, [
      el('div', { className: ['cta-meio-fotos'] }, fotos),
      el('p', { className: ['cta-meio-titulo'] }, [txt('Faça consultorias gratuitas com mentores de RH e encontre sua próxima vaga.')]),
      el('p', { className: ['cta-meio-apoio'] }, [txt(`Junte-se a mais de ${membros} membros da comunidade.`)]),
    ]),
    el('button', { type: 'button', className: ['btn', 'btn-laranja'], dataAbrirComunidade: '', dataCta: 'meio-do-artigo' }, [
      txt('Entrar na comunidade'),
    ]),
  ]);
}

export default function rehypeCtaMeio(opcoes) {
  return (arvore) => {
    let h2 = 0;
    const indice = arvore.children.findIndex((no) => {
      if (no.type === 'element' && no.tagName === 'h2') h2 += 1;
      return h2 === POSICAO_H2;
    });
    if (indice === -1) return;
    arvore.children.splice(indice, 0, bloco(opcoes));
  };
}
