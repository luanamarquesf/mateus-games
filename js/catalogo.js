"use strict";

/* =====================================================================
   CATÁLOGO DO MATEUS
   Jogos novos entram pelo + escondido no canto do rodapé.
   O formulário pede a URL do jogo, o título (o texto do botão)
   e a URL da imagem. Isso fica salvo neste navegador.

   A lista JOGOS_PRONTOS continua valendo para um jogo fixo no código:

   {
     titulo: "Nome do jogo",
     descricao: "Uma frase sobre o jogo.",
     faixa: "6+",
     capa: "assets/capa-do-jogo.jpg",
     link: "https://endereco-do-jogo.com"
   },

   A capa é o caminho da imagem, ou um endereço http(s).
   O link pode ficar vazio ("") se o jogo ainda não tiver endereço.
   faixa é a idade sugerida. Pode apagar essa linha se não for usar.

   CONQUISTAS — o mesmo jeito:

   {
     titulo: "Nome da conquista",
     descricao: "O que aconteceu.",
     ano: "2026"
   },

   Enquanto a lista estiver vazia, a página mostra cards reservados.
   Se entrar um item de verdade, ele ocupa o primeiro card.
   ===================================================================== */

const JOGOS_PRONTOS = [
  {
    titulo: "Políticos Kombat",
    capa: "assets/politicos-kombat.jpg",
    link: "https://mateus-ferreira10.itch.io/politicos-kombat"
  },
  {
    titulo: "Marvel: A Última Joia",
    capa: "assets/marvel-a-ultima-joia.jpg",
    link: "https://mateus-ferreira10.itch.io/marvel-a-ultima-joia"
  },
  {
    titulo: "Super Bool Mateus",
    capa: "assets/super-bool-mateus.jpg",
    link: "https://mateus-ferreira10.itch.io/superbool-mateus"
  },
  {
    titulo: "Gugo",
    capa: "assets/gugo.jpg",
    link: "https://netfelix140-netizen.github.io/Gugo/"
  },
];

const CHAVE_JOGOS = "mateus-games.jogos";

const CONQUISTAS_PRONTAS = [
  {
    titulo: "Andar de bike",
  },
];

const CARDS_DE_JOGOS = 6;
const CARDS_DE_CONQUISTAS = 4;

const ABAS = ["inicio", "jogos", "conquistas", "sobre"];

const TITULOS = {
  inicio: "Mateus Games",
  jogos: "Jogos · Mateus Games",
  conquistas: "Conquistas · Mateus Games",
  sobre: "Sobre · Mateus Games",
};

let focarNaProximaAba = false;

function escapar(valor) {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function urlSegura(url) {
  const valor = String(url || "").trim();
  if (!valor) return "";
  if (/^(javascript|data|vbscript):/i.test(valor)) return "";
  if (valor.startsWith("//")) return "";
  if (/^https?:\/\//i.test(valor)) return valor;
  if (valor.includes(":")) return "";
  return valor;
}

function numero(valor) {
  return String(valor).padStart(2, "0");
}

function itensValidos(lista) {
  return (Array.isArray(lista) ? lista : []).filter((item) => {
    return item && String(item.titulo || "").trim();
  });
}

function criarId() {
  if (window.crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `jogo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizarJogoSalvo(item) {
  return {
    id: String(item?.id || "").trim(),
    titulo: String(item?.titulo || "").trim(),
    link: urlSegura(item?.link),
    capa: urlSegura(item?.capa),
    descricao: String(item?.descricao || "").trim(),
    faixa: String(item?.faixa || "").trim(),
  };
}

function lerJogosSalvos() {
  try {
    const bruto = localStorage.getItem(CHAVE_JOGOS);
    const lista = bruto ? JSON.parse(bruto) : [];
    if (!Array.isArray(lista)) return [];

    let gravar = false;
    const jogos = [];
    lista.forEach((item) => {
      const jogo = normalizarJogoSalvo(item);
      if (!jogo.titulo || !/^https?:\/\//i.test(jogo.link)) return;
      if (!jogo.id) {
        jogo.id = criarId();
        gravar = true;
      }
      jogos.push(jogo);
    });

    if (gravar) localStorage.setItem(CHAVE_JOGOS, JSON.stringify(jogos));
    return jogos;
  } catch (erro) {
    return [];
  }
}

function gravarJogosSalvos(jogos) {
  localStorage.setItem(CHAVE_JOGOS, JSON.stringify(jogos));
}

function jogosVisiveis() {
  const fixos = itensValidos(JOGOS_PRONTOS);
  const links = new Set(
    fixos
      .map((jogo) => urlSegura(jogo.link))
      .filter((link) => /^https?:\/\//i.test(link))
  );
  const extras = lerJogosSalvos().filter((jogo) => !links.has(jogo.link));
  return [...fixos, ...extras];
}

function svgControle() {
  return `
    <svg class="icone" viewBox="0 0 86 52" aria-hidden="true">
      <rect x="8" y="10" width="70" height="32" rx="16" fill="currentColor"></rect>
      <rect x="2" y="18" width="14" height="16" rx="7" fill="currentColor"></rect>
      <rect x="70" y="18" width="14" height="16" rx="7" fill="currentColor"></rect>
      <path d="M24 26h12M30 20v12" stroke="#14121c" stroke-width="3.2" stroke-linecap="round"></path>
      <circle cx="55" cy="22" r="3.3" fill="#14121c"></circle>
      <circle cx="63" cy="31" r="3.3" fill="#14121c"></circle>
    </svg>`;
}

function svgMedalha() {
  return `
    <svg class="medalha" viewBox="0 0 72 84" aria-hidden="true">
      <path d="M24 8h10l5 16H29L24 8z" fill="currentColor" opacity="0.75"></path>
      <path d="M48 8H38l-5 16h10l5-16z" fill="currentColor"></path>
      <circle cx="36" cy="50" r="20" fill="#14121c" stroke="currentColor" stroke-width="4"></circle>
      <circle cx="36" cy="50" r="13" fill="none" stroke="currentColor" stroke-width="2" opacity="0.75"></circle>
      <path d="M36 42.2l1.8 4.1 4.5.5-3.4 3 .9 4.4L36 52.1l-3.8 2.1.9-4.4-3.4-3 4.5-.5z" fill="currentColor"></path>
    </svg>`;
}

function textoResumo(quantidade, tipo) {
  const minimo = tipo === "jogos" ? CARDS_DE_JOGOS : CARDS_DE_CONQUISTAS;
  const reserva = quantidade < minimo ? " Os outros cards continuam reservados." : "";

  if (quantidade === 0) {
    return tipo === "jogos"
      ? "Nenhum jogo publicado ainda. Os cards abaixo estão reservados."
      : "Nenhuma conquista publicada ainda. Os cards abaixo estão reservados.";
  }

  if (quantidade === 1) {
    const um = tipo === "jogos" ? "1 jogo publicado." : "1 conquista publicada.";
    return um + reserva;
  }

  const varios = tipo === "jogos"
    ? `${quantidade} jogos publicados.`
    : `${quantidade} conquistas publicadas.`;
  return varios + reserva;
}

function cardJogo(jogo, indice) {
  const titulo = escapar(jogo.titulo);
  const descricao = escapar(jogo.descricao || "");
  const faixa = String(jogo.faixa || "").trim();
  const capa = urlSegura(jogo.capa);
  const link = urlSegura(jogo.link);
  const externo = /^https?:\/\//i.test(link);
  const tom = (indice - 1) % 3;

  const faixaHtml = faixa
    ? `<span class="faixa">${escapar(faixa)}</span>`
    : "";

  const capaHtml = capa
    ? `<img class="capa-img" src="${escapar(capa)}" alt="Capa do jogo ${titulo}">`
    : `<div class="capa-miolo">${svgControle()}</div>`;

  const tituloHtml = link
    ? `<h3><a class="botao botao-pequeno" href="${escapar(link)}"${externo ? ' target="_blank" rel="noopener noreferrer"' : ""}>${titulo}</a></h3>`
    : `<h3>${titulo}</h3>`;

  return `
    <article class="card card-jogo tom-${tom}">
      <div class="capa">
        <span class="selo selo-pronto">Pronto</span>
        ${capaHtml}
      </div>
      <div class="card-corpo">
        <div class="card-linha">
          ${tituloHtml}
          ${faixaHtml}
        </div>
        ${descricao ? `<p class="mudo">${descricao}</p>` : ""}
      </div>
    </article>`;
}

function cardJogoReservado(indice) {
  const tom = (indice - 1) % 3;
  return `
    <article class="card card-jogo card-reserva tom-${tom}">
      <div class="capa">
        <span class="selo">Em breve</span>
        <div class="capa-miolo">
          ${svgControle()}
          <span class="numero">${numero(indice)}</span>
        </div>
      </div>
      <div class="card-corpo">
        <h3>Jogo ${numero(indice)}</h3>
        <p class="mudo">Quando o jogo ficar pronto, ele aparece aqui.</p>
      </div>
    </article>`;
}

function cardConquista(conquista, indice) {
  const titulo = escapar(conquista.titulo);
  const descricao = escapar(conquista.descricao || "");
  const ano = String(conquista.ano || "").trim();
  const tom = (indice - 1) % 3;

  return `
    <article class="medalhao tom-${tom}">
      ${svgMedalha()}
      ${ano ? `<p class="indice">${escapar(ano)}</p>` : ""}
      <h3>${titulo}</h3>
      ${descricao ? `<p class="mudo">${descricao}</p>` : ""}
    </article>`;
}

function cardConquistaReservada(indice) {
  const tom = (indice - 1) % 3;
  return `
    <article class="medalhao medalhao-reserva tom-${tom}">
      ${svgMedalha()}
      <p class="indice">${numero(indice)}</p>
      <h3>Conquista ${numero(indice)}</h3>
      <p class="mudo">Quando tiver uma conquista, ela aparece aqui.</p>
    </article>`;
}

function montarGrade(itens, minimo, desenharItem, desenharReserva) {
  const html = [];
  itens.forEach((item, indice) => {
    html.push(desenharItem(item, indice + 1));
  });
  const total = Math.max(minimo, itens.length);
  for (let i = itens.length; i < total; i += 1) {
    html.push(desenharReserva(i + 1));
  }
  return html.join("");
}

function renderizar() {
  const jogos = jogosVisiveis();
  const conquistas = itensValidos(CONQUISTAS_PRONTAS);
  const gradeJogos = document.getElementById("grade-jogos");
  const gradeConquistas = document.getElementById("grade-conquistas");
  const resumoJogos = document.getElementById("resumo-jogos");
  const resumoConquistas = document.getElementById("resumo-conquistas");

  if (gradeJogos) {
    gradeJogos.innerHTML = montarGrade(jogos, CARDS_DE_JOGOS, cardJogo, cardJogoReservado);
  }
  if (gradeConquistas) {
    gradeConquistas.innerHTML = montarGrade(
      conquistas,
      CARDS_DE_CONQUISTAS,
      cardConquista,
      cardConquistaReservada
    );
  }
  if (resumoJogos) resumoJogos.textContent = textoResumo(jogos.length, "jogos");
  if (resumoConquistas) resumoConquistas.textContent = textoResumo(conquistas.length, "conquistas");
}

function abrirAba(id, opcoes = {}) {
  const aba = ABAS.includes(id) ? id : "inicio";

  ABAS.forEach((nome) => {
    const painel = document.getElementById(`painel-${nome}`);
    const botao = document.getElementById(`aba-${nome}`);
    const ativo = nome === aba;
    if (painel) painel.hidden = !ativo;
    if (botao) {
      botao.setAttribute("aria-selected", ativo ? "true" : "false");
      botao.tabIndex = ativo ? 0 : -1;
    }
  });

  document.title = TITULOS[aba];

  if (!opcoes.semScroll) {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduzir ? "auto" : "smooth" });
  }

  if (opcoes.focarAba || focarNaProximaAba) {
    const botao = document.getElementById(`aba-${aba}`);
    if (botao) botao.focus();
    focarNaProximaAba = false;
  }
}

function abaPeloHash() {
  const nome = location.hash.replace("#", "");
  return ABAS.includes(nome) ? nome : "inicio";
}

document.addEventListener("click", (evento) => {
  const alvo = evento.target.closest("[data-ir]");
  if (!alvo) return;
  const destino = alvo.getAttribute("data-ir");
  if (!ABAS.includes(destino)) return;
  evento.preventDefault();
  if (location.hash === `#${destino}`) {
    abrirAba(destino);
    return;
  }
  location.hash = destino;
});

window.addEventListener("hashchange", () => {
  abrirAba(abaPeloHash());
});

document.querySelector(".abas")?.addEventListener("keydown", (evento) => {
  const atual = document.querySelector('.aba[aria-selected="true"]');
  const indice = ABAS.indexOf(atual ? atual.dataset.ir : "inicio");
  let proximo = indice;

  if (evento.key === "ArrowRight") proximo = (indice + 1) % ABAS.length;
  else if (evento.key === "ArrowLeft") proximo = (indice - 1 + ABAS.length) % ABAS.length;
  else if (evento.key === "Home") proximo = 0;
  else if (evento.key === "End") proximo = ABAS.length - 1;
  else return;

  evento.preventDefault();
  focarNaProximaAba = true;
  const destino = ABAS[proximo];
  if (location.hash === `#${destino}`) {
    abrirAba(destino, { focarAba: true });
    return;
  }
  location.hash = destino;
});

function mostrarAviso(id, texto) {
  const aviso = document.getElementById(id);
  if (!aviso) return;
  const outro = document.getElementById(id === "cadastro-erro" ? "cadastro-ok" : "cadastro-erro");
  if (outro && texto) outro.hidden = true;
  aviso.hidden = !texto;
  aviso.textContent = texto || "";
}

function desenharListaJogos() {
  const lista = document.getElementById("lista-jogos");
  if (!lista) return;
  const jogos = lerJogosSalvos();

  if (!jogos.length) {
    lista.innerHTML = `<li class="mudo">Nenhum jogo cadastrado ainda.</li>`;
    return;
  }

  lista.innerHTML = jogos.map((jogo) => `
    <li>
      <span>${escapar(jogo.titulo)}</span>
      <button type="button" class="botao botao-fantasma botao-miudo" data-remover="${escapar(jogo.id)}">Remover</button>
    </li>
  `).join("");
}

function atualizarPreview() {
  const figura = document.getElementById("cadastro-preview");
  const img = document.getElementById("cadastro-preview-img");
  const capa = urlSegura(document.getElementById("campo-capa")?.value);
  const valida = /^https?:\/\//i.test(capa);
  if (!figura || !img || !valida) {
    if (figura) figura.hidden = true;
    if (img) img.removeAttribute("src");
    return;
  }

  figura.hidden = true;
  img.onload = () => {
    figura.hidden = false;
  };
  img.onerror = () => {
    figura.hidden = true;
  };
  img.src = capa;
}

function abrirCadastro() {
  const dialog = document.getElementById("cadastro-jogo");
  if (!dialog || typeof dialog.showModal !== "function") return;
  mostrarAviso("cadastro-erro", "");
  mostrarAviso("cadastro-ok", "");
  desenharListaJogos();
  atualizarPreview();
  if (!dialog.open) dialog.showModal();
  document.getElementById("campo-titulo")?.focus();
}

function mostrarJogoNovo() {
  if (location.hash !== "#jogos") {
    location.hash = "jogos";
    return;
  }

  const cards = [...document.querySelectorAll("#grade-jogos .card:not(.card-reserva)")];
  const ultimo = cards.at(-1);
  if (!ultimo) return;
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ultimo.scrollIntoView({ block: "nearest", behavior: reduzir ? "auto" : "smooth" });
}

function aoEnviarJogo(evento) {
  evento.preventDefault();
  const form = evento.currentTarget;
  const titulo = form.titulo.value.trim();
  const link = urlSegura(form.link.value);
  const capa = urlSegura(form.capa.value);

  if (!titulo) {
    mostrarAviso("cadastro-erro", "Escreva o título do jogo.");
    form.titulo.focus();
    return;
  }
  if (!/^https?:\/\//i.test(link)) {
    mostrarAviso("cadastro-erro", "A URL do jogo precisa começar com http:// ou https://.");
    form.link.focus();
    return;
  }
  if (!/^https?:\/\//i.test(capa)) {
    mostrarAviso("cadastro-erro", "A URL da imagem precisa começar com http:// ou https://.");
    form.capa.focus();
    return;
  }

  const salvos = lerJogosSalvos();
  const repetido = salvos.some((jogo) => jogo.link === link)
    || itensValidos(JOGOS_PRONTOS).some((jogo) => urlSegura(jogo.link) === link);
  if (repetido) {
    mostrarAviso("cadastro-erro", "Esse jogo já está no catálogo.");
    form.link.focus();
    return;
  }

  salvos.push({
    id: criarId(),
    titulo,
    link,
    capa,
  });

  try {
    gravarJogosSalvos(salvos);
  } catch (erro) {
    mostrarAviso("cadastro-erro", "Não consegui salvar neste navegador.");
    return;
  }

  form.reset();
  atualizarPreview();
  desenharListaJogos();
  renderizar();
  mostrarAviso("cadastro-ok", "Jogo adicionado.");
  mostrarJogoNovo();
  form.titulo.focus();
}

function aoRemoverJogo(evento) {
  const botao = evento.target.closest("[data-remover]");
  if (!botao) return;
  const id = botao.getAttribute("data-remover");
  const jogos = lerJogosSalvos().filter((jogo) => jogo.id !== id);

  try {
    gravarJogosSalvos(jogos);
  } catch (erro) {
    mostrarAviso("cadastro-erro", "Não consegui salvar neste navegador.");
    return;
  }

  desenharListaJogos();
  renderizar();
  mostrarAviso("cadastro-ok", "Jogo removido.");
}

function iniciarCadastro() {
  const abrir = document.getElementById("abrir-cadastro");
  const dialog = document.getElementById("cadastro-jogo");
  const form = document.getElementById("form-jogo");
  if (!abrir || !dialog || !form) return;

  abrir.addEventListener("click", abrirCadastro);
  document.getElementById("fechar-cadastro")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (evento) => {
    if (evento.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    mostrarAviso("cadastro-erro", "");
    mostrarAviso("cadastro-ok", "");
  });
  document.getElementById("campo-capa")?.addEventListener("input", atualizarPreview);
  form.addEventListener("input", () => {
    mostrarAviso("cadastro-ok", "");
    mostrarAviso("cadastro-erro", "");
  });
  form.querySelectorAll("input").forEach((campo) => {
    campo.addEventListener("blur", () => {
      campo.value = campo.value.trim();
    });
  });
  form.addEventListener("submit", aoEnviarJogo);
  document.getElementById("lista-jogos")?.addEventListener("click", aoRemoverJogo);
}

renderizar();
abrirAba(abaPeloHash(), { semScroll: true });
iniciarCadastro();
