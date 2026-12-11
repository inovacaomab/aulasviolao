// assets/livros-data.js
// Este arquivo funciona como o sumário da Biblioteca de Estudos.

const bibliotecaData = [
  {
    categoria: "Técnica: Mão Direita",
    livros: [
      {
        titulo: "Dedilhado Essencial",
        capitulos: [
          { titulo: "1. Preparação para o Estudo", arquivo: "livros/mao-direita/01-preparacao-para-o-estudo.html" },
          { titulo: "2. Introdução à Mão Direita", arquivo: "livros/mao-direita/01-introducao.html" },
          { titulo: "3. O Fluxo dos Dedos", arquivo: "livros/mao-direita/02-o-fluxo-dos-dedos.html" },
          { titulo: "4. Dedilhado e Exercícios", arquivo: "livros/mao-direita/03-dedilhado-e-exercicios.html" }
        ]
      }
    ]
  },
  {
    categoria: "Escalas",
    livros: [
      {
        titulo: "Fundamentos das Escalas",
        capitulos: [
          { titulo: "1. A Escala Maior Natural", arquivo: "livros/escalas/01-escala-maior.html" },
          { titulo: "2. Escala Maior, Menores e Exóticas", arquivo: "livros/escalas/02-maior-menores-e-exoticas.html" },
          { titulo: "3. Modos Gregos a partir da Mesma Tônica", arquivo: "livros/escalas/03-modos-gregos-mesma-tonica.html", nova: true }
        ]
      }
    ]
  },
  {
    categoria: "Harmonia",
    livros: [
      {
        titulo: "Campo Harmônico",
        capitulos: [
          { titulo: "1. Introdução ao Campo Harmônico", arquivo: "livros/harmonia/01-introducao-campo-harmonico.html" },
          { titulo: "2. Funções Harmônicas", arquivo: "livros/harmonia/02-funcoes-harmonicas.html" },
          { titulo: "3. Intervalos", arquivo: "livros/harmonia/03-intervalos.html" },
          { titulo: "4. Progressões Harmônicas - Cadências", arquivo: "livros/harmonia/04-progressoes-e-cadencias.html" },
          { titulo: "5. Substituições para Progressão IIm7 - V7 - I7M", arquivo: "livros/harmonia/05-substituicoes-ii-v-i.html" },
          { titulo: "6. Ciclo Harmônico Menor", arquivo: "livros/harmonia/06-ciclo-harmonico-menor.html" }
        ]
      }
    ]
  }
];

// Export seguro para uso no navegador
if (typeof window !== "undefined") {
  window.bibliotecaData = bibliotecaData;
}
