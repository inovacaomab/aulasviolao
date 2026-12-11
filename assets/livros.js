// assets/livros.js
document.addEventListener("DOMContentLoaded", function () {
  const gridEl = document.getElementById("biblioteca-grid");
  const drawerEl = document.getElementById("leitor-drawer");
  const overlayEl = document.getElementById("leitor-overlay");
  const conteudoEl = document.getElementById("leitor-conteudo");
  const fecharBtn = document.getElementById("fechar-leitor");
  const drawerTituloEl = document.getElementById("drawer-titulo");

  const LS_KEY = "cv_progresso_biblioteca";

  // 1. Funções de Progresso (localStorage)
  function getProgresso() {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY)) || { ultimoLido: null, concluidos: [] };
    } catch (e) {
      return { ultimoLido: null, concluidos: [] };
    }
  }

  function setProgresso(progresso) {
    localStorage.setItem(LS_KEY, JSON.stringify(progresso));
  }

  // 2. Renderização do Grid da Biblioteca
  function renderizarBiblioteca() {
    const dados = window.bibliotecaData || [];
    const progresso = getProgresso();

    if (!gridEl) return;

    let html = "";

    // Banner de "Continuar Lendo"
    if (progresso.ultimoLido) {
      // Garantimos que não renderizamos o banner se ele já marcou o último lido como concluído?
      // Opcional: mostrar apenas se não estiver nos concluídos. Vamos mostrar sempre por conveniência de voltar a ler.
      const capConcluido = progresso.concluidos.includes(progresso.ultimoLido.arquivo);
      const label = capConcluido ? "Revise o que você leu" : "Continuar de onde parou";
      
      html += `
        <div class="bib-continue-banner btn-continuar" data-arquivo="${progresso.ultimoLido.arquivo}" data-titulo="${progresso.ultimoLido.titulo}">
          <div class="bib-continue-info">
            <small>${label}</small>
            <strong>${progresso.ultimoLido.titulo}</strong>
          </div>
          <div class="bib-continue-action">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </div>
        </div>
      `;
    }

    dados.forEach((secao) => {
      html += `<div class="bib-secao">`;
      html += `<h3 class="bib-categoria">${secao.categoria}</h3>`;
      html += `<div class="bib-livros">`;
      
      secao.livros.forEach((livro) => {
        html += `
          <div class="bib-card">
            <h4>${livro.titulo}</h4>
            <ul class="bib-capitulos">
        `;
        
        livro.capitulos.forEach((cap) => {
          const isLido = progresso.concluidos.includes(cap.arquivo);
          const isUltimo = progresso.ultimoLido && progresso.ultimoLido.arquivo === cap.arquivo;
          const isNovaAula = Boolean(cap.nova) && !isLido && !isUltimo;
          
          let badgeHtml = "";
          if (isLido) {
            badgeHtml = `<span class="badge-status concluido">✓ Concluído</span>`;
          } else if (isUltimo) {
            badgeHtml = `<span class="badge-status lendo">📖 Lendo</span>`;
          } else if (isNovaAula) {
            badgeHtml = `<span class="badge-status nova-aula">✨ Nova aula</span>`;
          } else {
            badgeHtml = `<span class="badge-status novo">Novo</span>`;
          }

          const btnClasse = isNovaAula ? "btn-capitulo nova-aula" : "btn-capitulo";

          html += `
            <li>
              <button class="${btnClasse}" data-arquivo="${cap.arquivo}" data-titulo="${cap.titulo}">
                <div class="btn-cap-text">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
                  <span>${cap.titulo}</span>
                </div>
                ${badgeHtml}
              </button>
            </li>
          `;
        });
        
        html += `</ul></div>`;
      });
      
      html += `</div></div>`;
    });
    
    gridEl.innerHTML = html;
  }

  // 3. Lógica para abrir o Drawer
  // Expomos globalmente para o banner "Continuar Lendo" poder chamar ou usar event listener
  window.abrirLeitor = function (arquivo, titulo) {
    conteudoEl.innerHTML = '<p class="muted" style="text-align:center; margin-top:40px;">Carregando conteúdo...</p>';
    if (drawerTituloEl) drawerTituloEl.textContent = titulo;
    
    // Atualiza progresso: define como último lido
    let progresso = getProgresso();
    progresso.ultimoLido = { arquivo, titulo };
    setProgresso(progresso);
    renderizarBiblioteca(); // Atualiza os badges visuais por trás
    
    drawerEl.classList.add("open");
    if(overlayEl) overlayEl.classList.add("open");
    document.body.style.overflow = "hidden";

    // Busca o arquivo
    fetch(arquivo)
      .then(response => {
        if (!response.ok) throw new Error("Erro ao carregar o conteúdo.");
        return response.text();
      })
      .then(html => {
        let progressoAposFetch = getProgresso();
        const jaConcluido = progressoAposFetch.concluidos.includes(arquivo);
        
        // Injeta o botão de marcação de leitura no final
        let btnAcaoHtml = "";
        if (!jaConcluido) {
          btnAcaoHtml = `
            <div class="drawer-footer-action">
              <button id="btn-marcar-lido" class="btn primary" data-arquivo="${arquivo}">
                ✓ Marcar como Lido
              </button>
            </div>
          `;
        } else {
          btnAcaoHtml = `
            <div class="drawer-footer-action concluido-texto">
              <span style="color: #10b981; font-weight: bold; font-size: 1.1rem;">
                ✓ Capítulo Concluído
              </span>
            </div>
          `;
        }

        conteudoEl.innerHTML = html + btnAcaoHtml;

        // Anexa o evento no botão injetado
        const btnLido = document.getElementById("btn-marcar-lido");
        if (btnLido) {
          btnLido.addEventListener("click", function() {
            let p = getProgresso();
            if (!p.concluidos.includes(arquivo)) {
              p.concluidos.push(arquivo);
              setProgresso(p);
              renderizarBiblioteca();
              fecharLeitor(); // Fecha o drawer opcionalmente, dá uma sensação de "pronto, próximo!"
            }
          });
        }
      })
      .catch(error => {
        console.error("Fetch error:", error);
        conteudoEl.innerHTML = `<p style="color:red; text-align:center; margin-top:40px;">Conteúdo indisponível. (${error.message})</p>`;
      });
  }

  function fecharLeitor() {
    drawerEl.classList.remove("open");
    if(overlayEl) overlayEl.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => {
        conteudoEl.innerHTML = "";
    }, 300);
  }

  // 4. Delegação de Eventos (Clicks)
  if (gridEl) {
    gridEl.addEventListener("click", function (e) {
      // Clique num capítulo
      const btnCap = e.target.closest(".btn-capitulo");
      if (btnCap) {
        const arquivo = btnCap.getAttribute("data-arquivo");
        const titulo = btnCap.getAttribute("data-titulo");
        if (arquivo) abrirLeitor(arquivo, titulo);
        return;
      }
      
      // Clique no botão Continuar Lendo
      const btnCont = e.target.closest(".btn-continuar");
      if (btnCont) {
        const arquivo = btnCont.getAttribute("data-arquivo");
        const titulo = btnCont.getAttribute("data-titulo");
        if (arquivo) abrirLeitor(arquivo, titulo);
        return;
      }
    });
  }

  if (fecharBtn) fecharBtn.addEventListener("click", fecharLeitor);
  if (overlayEl) overlayEl.addEventListener("click", fecharLeitor);
  
  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape" && drawerEl.classList.contains("open")) {
      fecharLeitor();
    }
  });

  // Init principal
  renderizarBiblioteca();
});

// Funcionalidade de Áudio para Escalas
let audioCtx;
let activeOscillators = [];
let activeTimeouts = [];
let playingButton = null;

window.playScale = function(intervals, btnElement) {
  if (playingButton === btnElement) {
    stopScale();
    return;
  }
  
  stopScale();

  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  playingButton = btnElement;
  if (!btnElement.dataset.originalText) {
    btnElement.dataset.originalText = btnElement.innerHTML;
  }
  btnElement.style.backgroundColor = '#28a745';
  btnElement.innerHTML = '&#9632; Parar';
  
  const baseFreq = 261.63;
  let time = audioCtx.currentTime;
  
  intervals.forEach((semitones) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.value = baseFreq * Math.pow(2, semitones / 12);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.3, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
    
    osc.start(time);
    osc.stop(time + 0.5);
    
    activeOscillators.push(osc);
    time += 0.35;
  });
  
  const totalDurationMs = (time - audioCtx.currentTime) * 1000;
  const finishTimeout = setTimeout(() => {
    resetButton(btnElement);
    playingButton = null;
    activeOscillators = [];
    activeTimeouts = [];
  }, totalDurationMs);
  
  activeTimeouts.push(finishTimeout);
};

// Funcionalidade de Áudio para Cadências e Acordes
window.playCadence = function(chordList, btnElement) {
  if (playingButton === btnElement) {
    stopScale();
    return;
  }
  
  stopScale();

  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  playingButton = btnElement;
  if (!btnElement.dataset.originalText) {
    btnElement.dataset.originalText = btnElement.innerHTML;
  }
  btnElement.style.backgroundColor = '#28a745';
  btnElement.innerHTML = '&#9632; Parar';

  const baseFreq = 261.63; // C4
  let currentTime = audioCtx.currentTime;

  chordList.forEach((chordNotes, chordIdx) => {
    const chordStartTime = currentTime + (chordIdx * 1.4);
    chordNotes.forEach((semitones, noteIdx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.value = baseFreq * Math.pow(2, semitones / 12);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const noteStartTime = chordStartTime + (noteIdx * 0.035);
      const isLast = (chordIdx === chordList.length - 1);
      const noteDuration = isLast ? 2.2 : 1.35;

      gain.gain.setValueAtTime(0, noteStartTime);
      gain.gain.linearRampToValueAtTime(0.18, noteStartTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, noteStartTime + noteDuration);

      osc.start(noteStartTime);
      osc.stop(noteStartTime + noteDuration);

      activeOscillators.push(osc);
    });
  });

  const totalDurationMs = (chordList.length * 1.4 + 1.0) * 1000;
  const finishTimeout = setTimeout(() => {
    resetButton(btnElement);
    playingButton = null;
    activeOscillators = [];
    activeTimeouts = [];
  }, totalDurationMs);

  activeTimeouts.push(finishTimeout);
};

window.stopScale = function() {
  if (playingButton) {
    resetButton(playingButton);
    playingButton = null;
  }
  activeOscillators.forEach(osc => {
    try { osc.stop(); } catch(e) {}
  });
  activeOscillators = [];
  activeTimeouts.forEach(t => clearTimeout(t));
  activeTimeouts = [];
};

function resetButton(btnElement) {
  if (!btnElement) return;
  btnElement.style.backgroundColor = '';
  btnElement.innerHTML = btnElement.dataset.originalText || '&#9658; Ouvir';
}

// Painel Interativo: Modos Gregos a partir da Mesma Tônica
window.selecionarTonicaModos = function (tonica) {
  const escalasMaiores = {
    'C':  ['C',  'D',  'E',  'F',  'G',  'A',  'B'],
    'Db': ['Db', 'Eb', 'F',  'Gb', 'Ab', 'Bb', 'C'],
    'D':  ['D',  'E',  'F#', 'G',  'A',  'B',  'C#'],
    'Eb': ['Eb', 'F',  'G',  'Ab', 'Bb', 'C',  'D'],
    'E':  ['E',  'F#', 'G#', 'A',  'B',  'C#', 'D#'],
    'F':  ['F',  'G',  'A',  'Bb', 'C',  'D',  'E'],
    'F#': ['F#', 'G#', 'A#', 'B',  'C#', 'D#', 'E#'],
    'Gb': ['Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F'],
    'G':  ['G',  'A',  'B',  'C',  'D',  'E',  'F#'],
    'Ab': ['Ab', 'Bb', 'C',  'Db', 'Eb', 'F',  'G'],
    'A':  ['A',  'B',  'C#', 'D',  'E',  'F#', 'G#'],
    'Bb': ['Bb', 'C',  'D',  'Eb', 'F',  'G',  'A'],
    'B':  ['B',  'C#', 'D#', 'E',  'F#', 'G#', 'A#']
  };

  const configTonicas = {
    'C': { nomePt: 'Dó (C)',  offset: 0,  pais: ['C', 'Bb', 'Ab', 'G',  'F',  'Eb', 'Db'] },
    'D': { nomePt: 'Ré (D)',  offset: 2,  pais: ['D', 'C',  'Bb', 'A',  'G',  'F',  'Eb'] },
    'E': { nomePt: 'Mi (E)',  offset: 4,  pais: ['E', 'D',  'C',  'B',  'A',  'G',  'F']  },
    'F': { nomePt: 'Fá (F)',  offset: 5,  pais: ['F', 'Eb', 'Db', 'C',  'Bb', 'Ab', 'Gb'] },
    'G': { nomePt: 'Sol (G)', offset: 7,  pais: ['G', 'F',  'Eb', 'D',  'C',  'Bb', 'Ab'] },
    'A': { nomePt: 'Lá (A)',  offset: 9,  pais: ['A', 'G',  'F',  'E',  'D',  'C',  'Bb'] },
    'B': { nomePt: 'Si (B)',  offset: 11, pais: ['B', 'A',  'G',  'F#', 'E',  'D',  'C']  }
  };

  const modosMeta = [
    { nome: 'Jônio',     grau: '1º grau', passo: null,       tipo: 'maior',    tag: 'Maior',                sentimento: 'alegre, estável, luminoso e resolvido (é a própria escala maior natural).', intervals: [0,2,4,5,7,9,11,12] },
    { nome: 'Dórico',    grau: '2º grau', passo: '−1 tom',   tipo: 'menor',    tag: 'Menor',                sentimento: 'menor sofisticado, leve e esperançoso — melancólico, mas com um brilho suave da 6ª maior.', intervals: [0,2,3,5,7,9,10,12] },
    { nome: 'Frígio',    grau: '3º grau', passo: '−1 tom',   tipo: 'menor',    tag: 'Menor',                sentimento: 'tenso, misterioso e exótico (muito ligado à sonoridade espanhola e flamenca pela 2ª menor).', intervals: [0,1,3,5,7,8,10,12] },
    { nome: 'Lídio',     grau: '4º grau', passo: '−½ tom',   tipo: 'maior',    tag: 'Maior',                sentimento: 'aberto, sonhador, elevado e cinematográfico (a 4ª aumentada traz sensação de leveza e magia).', intervals: [0,2,4,6,7,9,11,12] },
    { nome: 'Mixolídio', grau: '5º grau', passo: '−1 tom',   tipo: 'maior',    tag: 'Maior',                sentimento: 'descontraído, vibrante e com balanço (muito presente no baião, blues, rock e música brasileira).', intervals: [0,2,4,5,7,9,10,12] },
    { nome: 'Eólio',     grau: '6º grau', passo: '−1 tom',   tipo: 'menor',    tag: 'Menor Natural',        sentimento: 'introspectivo, emotivo e nostálgico (é a própria escala menor natural).', intervals: [0,2,3,5,7,8,10,12] },
    { nome: 'Lócrio',    grau: '7º grau', passo: '−1 tom',   tipo: 'diminuto', tag: 'Meio-diminuto (m7b5)', sentimento: 'instável, sombrio e cheio de suspense — pede resolução para outro acorde.', intervals: [0,1,3,5,6,8,10,12] }
  ];

  const cfg = configTonicas[tonica];
  if (!cfg) return;

  if (typeof window.stopScale === 'function') window.stopScale();

  // Atualiza botões ativos
  const selector = document.getElementById('modos-tonica-selector');
  if (selector) {
    selector.querySelectorAll('.btn-tonica').forEach(btn => {
      btn.classList.toggle('ativo', btn.getAttribute('data-tonica') === tonica);
    });
  }

  // Atualiza textos do diagrama SVG
  const svgCentro = document.getElementById('svg-tonica-centro');
  if (svgCentro) svgCentro.textContent = tonica;

  cfg.pais.forEach((pai, idx) => {
    const el = document.getElementById('svg-ton-' + idx);
    if (el) el.textContent = pai;
  });

  // Atualiza títulos
  const tituloEl = document.getElementById('modos-titulo-tonica');
  const textoEl = document.getElementById('modos-texto-tonica');
  if (tituloEl) tituloEl.textContent = cfg.nomePt;
  if (textoEl) textoEl.textContent = cfg.nomePt;

  // Atualiza lista de cards dos 7 modos
  const listaEl = document.getElementById('modos-lista-cards');
  if (!listaEl) return;

  let html = '';
  modosMeta.forEach((m, idx) => {
    const pai = cfg.pais[idx];
    const escalaPai = escalasMaiores[pai] || [];
    // Rotaciona a escala do tom pai começando no grau correspondente (idx)
    const notasModo = [];
    for (let i = 0; i < 7; i++) {
      notasModo.push(escalaPai[(idx + i) % 7]);
    }
    notasModo.push(notasModo[0]); // oitava

    // Monta os semitons subindo e descendo transpostos para a tônica
    const up = m.intervals.map(n => n + cfg.offset);
    const down = up.slice(0, -1).reverse();
    const seqAudio = JSON.stringify(up.concat(down));

    let regraHtml = '';
    if (idx === 0) {
      regraHtml = `<strong>Referência (Tônica):</strong> Escala no tom de <strong>${pai}</strong> (${m.grau} de ${pai}), tocada de <strong>${tonica} até ${tonica}</strong>.<br><em>Sentimento:</em> ${m.sentimento}`;
    } else {
      const paiAnterior = cfg.pais[idx - 1];
      const extraLocrio = idx === 6
        ? ` Possui 3ª menor e 5ª diminuta. Descendo mais <strong>−½ tom</strong>, voltamos para <strong>${tonica}</strong>.`
        : '';
      regraHtml = `<strong>${m.passo} (de ${paiAnterior} para ${pai}):</strong> Escala no tom de <strong>${pai}</strong> (${m.grau} de ${pai}), tocada de <strong>${tonica} até ${tonica}</strong>.${extraLocrio}<br><em>Sentimento:</em> ${m.sentimento}`;
    }

    const cardClass = m.tipo === 'maior' ? 'modo-card' : `modo-card ${m.tipo}`;

    html += `
      <div class="${cardClass}">
        <div class="modo-card-top">
          <div>
            <span class="modo-nome">${idx + 1}. ${tonica} ${m.nome}</span>
            <span class="modo-tag ${m.tipo}">${m.tag}</span>
          </div>
          <button class="play-btn" onclick="playScale(${seqAudio}, this)">&#9658; Ouvir</button>
        </div>
        <div class="modo-regra">${regraHtml}</div>
        <div class="modo-notas">${notasModo.join(' — ')}</div>
      </div>
    `;
  });

  listaEl.innerHTML = html;
};
