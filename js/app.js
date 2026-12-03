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

function ler() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; }
}

function salvar(consultas) {
  try { localStorage.setItem(CHAVE, JSON.stringify(consultas)); } catch {}
}

let consultas = ler();

function mostrarAba(nome) {
  painelAgendar.hidden = nome !== 'agendar';
  painelConsultas.hidden = nome !== 'consultas';
  document.querySelectorAll('.aba').forEach((botao) => {
    const ativa = botao.dataset.aba === nome;
    botao.classList.toggle('ativa', ativa);
    botao.setAttribute('aria-selected', ativa ? 'true' : 'false');
  });
}

function desenhar() {
  lista.innerHTML = '';
  consultas
    .sort((a, b) => a.quando.localeCompare(b.quando))
    .forEach((c, i) => {
      const item = document.createElement('li');
      const data = new Date(c.quando).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
      item.innerHTML = `<div><strong>${c.pet}</strong> · ${c.servico}<small>${c.tutor} — ${data}</small></div>`;
      const remover = document.createElement('button');
      remover.title = 'Cancelar consulta';
      remover.textContent = '×';
      remover.onclick = () => { consultas.splice(i, 1); salvar(consultas); desenhar(); };
      item.appendChild(remover);
      lista.appendChild(item);
    });
  total.textContent = consultas.length;
  if (totalAba) totalAba.textContent = consultas.length;
  vazio.hidden = consultas.length > 0;
}

document.querySelectorAll('[data-aba]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarAba(el.dataset.aba);
  });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const dados = Object.fromEntries(new FormData(form));
  consultas.push(dados);
  salvar(consultas);
  desenhar();
  form.reset();
  mostrarAba('agendar');
  aviso.textContent = `Consulta de ${dados.pet} confirmada!`;
  aviso.hidden = false;
  setTimeout(() => (aviso.hidden = true), 3000);
});

desenhar();
