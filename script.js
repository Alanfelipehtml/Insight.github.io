/* ==========================================================
   1) SEUS DADOS DE CONTATO: edite SOMENTE este bloco.
   Os links do site inteiro (topo, botão flutuante, contato e orçamento) usam esses valores.
   ========================================================== */
const CONTATO = {
  whatsapp: "5579999999999",          // 55 + DDD + número, só dígitos (ex.: 5579912345678)
  email: "seuemail@exemplo.com",      // seu e-mail
  instagram: "seuinstagram",          // seu usuário, sem o @
  mensagemPadrao: "Olá! Vim pelo site da INSIGHT e quero um orçamento."
};

/* Frases que ficam sendo "digitadas" no início do site */
const FRASES = ["sites institucionais.", "lojas virtuais.", "landing pages.", "sistemas sob medida.", "o que o seu negócio precisar."];

/* ==========================================================
   2) Preenche os links com os dados acima
   ========================================================== */
const linkWhats = (texto) => `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(texto)}`;

document.querySelectorAll("[data-contato]").forEach((el) => {
  const tipo = el.dataset.contato;
  if (tipo === "whatsapp")  el.href = linkWhats(CONTATO.mensagemPadrao);
  if (tipo === "email")     el.href = `mailto:${CONTATO.email}`;
  if (tipo === "instagram") el.href = `https://instagram.com/${CONTATO.instagram}`;
});
document.querySelectorAll("[data-texto]").forEach((el) => {
  if (el.dataset.texto === "email")     el.textContent = CONTATO.email;
  if (el.dataset.texto === "instagram") el.textContent = "@" + CONTATO.instagram;
});
document.getElementById("ano").textContent = new Date().getFullYear();

const menosMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ==========================================================
   3) Rolagem: menu com fundo, barra de progresso e linha do processo
   ========================================================== */
const topo = document.getElementById("topo");
const barra = document.getElementById("progresso");
const passos = document.getElementById("passos");

function aoRolar() {
  topo.classList.toggle("rolou", scrollY > 30);
  barra.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight || 1)})`;

  // A linha verde do processo avança conforme a seção passa pela tela
  const r = passos.getBoundingClientRect();
  const avanco = Math.min(Math.max((innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.3), 0), 1);
  passos.style.setProperty("--avanco", avanco.toFixed(3));
}
addEventListener("scroll", aoRolar, { passive: true });
aoRolar();

/* ==========================================================
   4) Mouse: luz verde que segue o cursor + formas com efeito de profundidade
   ========================================================== */
const brilho = document.getElementById("brilho");
const formas = document.querySelectorAll(".forma");

addEventListener("pointermove", (e) => {
  brilho.style.transform = `translate(${e.clientX - 280}px, ${e.clientY - 280}px)`;
  if (menosMovimento) return;
  const cx = e.clientX / innerWidth - .5, cy = e.clientY / innerHeight - .5;
  formas.forEach((f) => {
    const p = Number(f.dataset.prof);
    f.style.transform = `translate(${cx * p}px, ${cy * p}px)`;
  });
});

/* ==========================================================
   5) Texto digitando e apagando
   ========================================================== */
const alvo = document.getElementById("digitado");
let f = 0, c = 0, apagando = false;

function digitar() {
  const frase = FRASES[f];
  c += apagando ? -1 : 1;
  alvo.textContent = frase.slice(0, c);

  let espera = apagando ? 35 : 75;
  if (!apagando && c === frase.length) { apagando = true; espera = 1500; }
  else if (apagando && c === 0) { apagando = false; f = (f + 1) % FRASES.length; espera = 400; }
  setTimeout(digitar, espera);
}
menosMovimento ? (alvo.textContent = FRASES[0]) : digitar();

/* ==========================================================
   6) Faixa de palavras: duplica o conteúdo para o loop ser contínuo
   ========================================================== */
const trilho = document.getElementById("trilho");
trilho.innerHTML += trilho.innerHTML + trilho.innerHTML + trilho.innerHTML;
trilho.style.animationDuration = "50s";

/* ==========================================================
   7) Cartões de serviço acendem onde o mouse está
   ========================================================== */
document.querySelectorAll(".cartao").forEach((cartao) => {
  cartao.addEventListener("pointermove", (e) => {
    const r = cartao.getBoundingClientRect();
    cartao.style.setProperty("--x", e.clientX - r.left + "px");
    cartao.style.setProperty("--y", e.clientY - r.top + "px");
  });
});

/* ==========================================================
   8) Elementos .revelar aparecem ao entrar na tela
   ========================================================== */
const observador = new IntersectionObserver((itens) => {
  itens.forEach((i) => { if (i.isIntersecting) { i.target.classList.add("visivel"); observador.unobserve(i.target); } });
}, { threshold: 0.15 });
document.querySelectorAll(".revelar").forEach((el) => observador.observe(el));

/* ==========================================================
   9) Simulador de orçamento
   ========================================================== */
const opcoes = document.querySelectorAll(".opcao input");
const totalEl = document.getElementById("total");
const real = (n) => "R$ " + n.toLocaleString("pt-BR");
let totalAtual = 0, animacao;

// Faz o número "rolar" até o novo valor
function animarTotal(destino) {
  cancelAnimationFrame(animacao);
  const inicio = totalAtual, t0 = performance.now();
  (function passo(t) {
    const p = Math.min((t - t0) / 500, 1);
    totalAtual = Math.round(inicio + (destino - inicio) * p);
    totalEl.textContent = real(totalAtual);
    if (p < 1) animacao = requestAnimationFrame(passo);
  })(t0);
}

const selecionados = () => [...opcoes].filter((o) => o.checked);
opcoes.forEach((o) => o.addEventListener("change", () => {
  animarTotal(selecionados().reduce((soma, x) => soma + Number(x.dataset.preco), 0));
}));

document.getElementById("enviar").addEventListener("click", () => {
  const nome = document.getElementById("nome").value.trim();
  const itens = selecionados().map((x) => "- " + x.dataset.nome).join("\n");
  const msg = `Olá! Me chamo ${nome || "(nome)"} e vim pelo site da INSIGHT.\n` +
    (itens ? `Tenho interesse em:\n${itens}\nEstimativa do site: ${totalEl.textContent}` : "Quero fazer um orçamento.");
  window.open(linkWhats(msg), "_blank", "noopener");
});
