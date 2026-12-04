// Agenda simples: guarda as consultas no navegador (localStorage).
const CHAVE = 'petvet-consultas';
const form = document.getElementById('agendar');
const lista = document.getElementById('lista');
const total = document.getElementById('total');
const totalAba = document.getElementById('total-aba');
const vazio = document.getElementById('vazio');
const aviso = document.getElementById('aviso');
const painelAgendar = document.getElementById('painel-agendar');
const painelConsultas = document.getElementById('painel-consultas');
const calendario = document.getElementById('calendario');
const mesTitulo = document.getElementById('mes-titulo');
const detalheTitulo = document.getElementById('detalhe-titulo');
const botaoAnterior = document.getElementById('mes-anterior');
const botaoProximo = document.getElementById('mes-proximo');
const botaoHoje = document.getElementById('mes-hoje');

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function doisDigitos(n) {
  return String(n).padStart(2, '0');
}

function chaveData(d) {
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
}

function chaveDia(quando) {
  return String(quando).slice(0, 10);
}

function ler() {
  try {
    const lidas = JSON.parse(localStorage.getItem(CHAVE)) || [];
    lidas.forEach((c, i) => {
      if (!c.id) c.id = `${Date.now()}-${i}`;
    });
    return lidas;
  } catch { return []; }
}

function salvar(consultas) {
  try { localStorage.setItem(CHAVE, JSON.stringify(consultas)); } catch {}
}

let consultas = ler();
const hoje = new Date();
let mesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
let diaSelecionado = chaveData(hoje);

function mostrarAba(nome) {
  painelAgendar.hidden = nome !== 'agendar';
  painelConsultas.hidden = nome !== 'consultas';
  document.querySelectorAll('.aba').forEach((botao) => {
    const ativa = botao.dataset.aba === nome;
    botao.classList.toggle('ativa', ativa);
    botao.setAttribute('aria-selected', ativa ? 'true' : 'false');
  });
}

function desenharCalendario() {
  calendario.innerHTML = '';
  mesTitulo.textContent = mesAtual.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  DIAS_SEMANA.forEach((nome) => {
    const cab = document.createElement('div');
    cab.className = 'dia-semana';
    cab.textContent = nome;
    calendario.appendChild(cab);
  });
  const ano = mesAtual.getFullYear();
  const mes = mesAtual.getMonth();
  for (let i = 0; i < new Date(ano, mes, 1).getDay(); i++) {
    const fora = document.createElement('div');
    fora.className = 'dia fora';
    calendario.appendChild(fora);
  }
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const chaveHoje = chaveData(new Date());
  for (let d = 1; d <= diasNoMes; d++) {
    const chave = `${ano}-${doisDigitos(mes + 1)}-${doisDigitos(d)}`;
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'dia';
    if (chave === chaveHoje) botao.classList.add('hoje');
    if (chave === diaSelecionado) botao.classList.add('selecionado');
    const numero = document.createElement('span');
    numero.className = 'numero';
    numero.textContent = d;
    botao.appendChild(numero);
    const doDia = consultas
      .filter((c) => chaveDia(c.quando) === chave)
      .sort((a, b) => a.quando.localeCompare(b.quando));
    doDia.slice(0, 3).forEach((c) => {
      const chip = document.createElement('span');
      chip.className = 'evento';
      chip.textContent = `${c.quando.slice(11, 16)} ${c.pet}`;
      botao.appendChild(chip);
    });
    if (doDia.length > 3) {
      const mais = document.createElement('span');
      mais.className = 'evento mais';
      mais.textContent = `+${doDia.length - 3}`;
      botao.appendChild(mais);
    }
    botao.onclick = () => { diaSelecionado = chave; desenhar(); };
    calendario.appendChild(botao);
  }
}

function desenhar() {
  desenharCalendario();
  lista.innerHTML = '';
  const [a, m, d] = diaSelecionado.split('-').map(Number);
  detalheTitulo.textContent = new Date(a, m - 1, d).toLocaleDateString('pt-BR', { dateStyle: 'full' });
  const doDia = consultas
    .filter((c) => chaveDia(c.quando) === diaSelecionado)
    .sort((x, y) => x.quando.localeCompare(y.quando));
  doDia.forEach((c) => {
    const item = document.createElement('li');
    const bloco = document.createElement('div');
    const forte = document.createElement('strong');
    forte.textContent = c.pet;
    const pequeno = document.createElement('small');
    pequeno.textContent = `${c.tutor} — ${c.quando.slice(11, 16)}`;
    bloco.appendChild(forte);
    bloco.appendChild(document.createTextNode(` · ${c.servico}`));
    bloco.appendChild(pequeno);
    item.appendChild(bloco);
    const remover = document.createElement('button');
    remover.title = 'Cancelar consulta';
    remover.textContent = '×';
    remover.onclick = () => {
      consultas = consultas.filter((x) => x.id !== c.id);
      salvar(consultas);
      desenhar();
    };
    item.appendChild(remover);
    lista.appendChild(item);
  });
  total.textContent = consultas.length;
  if (totalAba) totalAba.textContent = consultas.length;
  vazio.hidden = doDia.length > 0;
}

document.querySelectorAll('[data-aba]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarAba(el.dataset.aba);
  });
});

document.querySelectorAll('a[href="#contato"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    const secao = document.getElementById('contato');
    if (secao) secao.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

botaoAnterior.addEventListener('click', () => {
  mesAtual = new Date(mesAtual.getFullYear(), mesAtual.getMonth() - 1, 1);
  desenhar();
});

botaoProximo.addEventListener('click', () => {
  mesAtual = new Date(mesAtual.getFullYear(), mesAtual.getMonth() + 1, 1);
  desenhar();
});

botaoHoje.addEventListener('click', () => {
  const agora = new Date();
  mesAtual = new Date(agora.getFullYear(), agora.getMonth(), 1);
  diaSelecionado = chaveData(agora);
  desenhar();
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const dados = Object.fromEntries(new FormData(form));
  dados.id = String(Date.now());
  consultas.push(dados);
  salvar(consultas);
  diaSelecionado = chaveDia(dados.quando);
  const [a, m] = diaSelecionado.split('-').map(Number);
  mesAtual = new Date(a, m - 1, 1);
  desenhar();
  form.reset();
  mostrarAba('consultas');
  aviso.textContent = `Consulta de ${dados.pet} confirmada!`;
  aviso.hidden = false;
  setTimeout(() => (aviso.hidden = true), 3000);
});

desenhar();
