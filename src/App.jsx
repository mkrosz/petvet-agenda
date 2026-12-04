import { useState, useEffect } from 'react';

const CHAVE = 'petvet-consultas';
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

const FORM_VAZIO = { tutor: '', pet: '', servico: 'Consulta geral', quando: '' };

export default function App() {
  const [consultas, setConsultas] = useState(ler);
  const [aba, setAba] = useState('agendar');
  const [mesAtual, setMesAtual] = useState(() => {
    const h = new Date();
    return new Date(h.getFullYear(), h.getMonth(), 1);
  });
  const [diaSelecionado, setDiaSelecionado] = useState(() => chaveData(new Date()));
  const [aviso, setAviso] = useState('');
  const [form, setForm] = useState(FORM_VAZIO);

  useEffect(() => {
    try { localStorage.setItem(CHAVE, JSON.stringify(consultas)); } catch {}
  }, [consultas]);

  function mudar(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function enviar(e) {
    e.preventDefault();
    const nova = { ...form, id: String(Date.now()) };
    setConsultas([...consultas, nova]);
    const dia = chaveDia(nova.quando);
    setDiaSelecionado(dia);
    const [a, m] = dia.split('-').map(Number);
    setMesAtual(new Date(a, m - 1, 1));
    setForm(FORM_VAZIO);
    setAba('consultas');
    setAviso(`Consulta de ${nova.pet} confirmada!`);
    setTimeout(() => setAviso(''), 3000);
  }

  function irContato(e) {
    e.preventDefault();
    const secao = document.getElementById('contato');
    if (secao) secao.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function irHoje() {
    const agora = new Date();
    setMesAtual(new Date(agora.getFullYear(), agora.getMonth(), 1));
    setDiaSelecionado(chaveData(agora));
  }

  const ano = mesAtual.getFullYear();
  const mes = mesAtual.getMonth();
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const primeiroDia = new Date(ano, mes, 1).getDay();
  const chaveHoje = chaveData(new Date());

  function doDiaOrdenado(chave) {
    return consultas
      .filter((c) => chaveDia(c.quando) === chave)
      .sort((a, b) => a.quando.localeCompare(b.quando));
  }

  const [a, m, d] = diaSelecionado.split('-').map(Number);
  const tituloDia = new Date(a, m - 1, d).toLocaleDateString('pt-BR', { dateStyle: 'full' });
  const doDiaSel = doDiaOrdenado(diaSelecionado);

  const dias = [];
  for (let i = 0; i < primeiroDia; i++) {
    dias.push(<div key={`f${i}`} className="dia fora"></div>);
  }
  for (let dia = 1; dia <= diasNoMes; dia++) {
    const chave = `${ano}-${doisDigitos(mes + 1)}-${doisDigitos(dia)}`;
    const doDia = doDiaOrdenado(chave);
    let classe = 'dia';
    if (chave === chaveHoje) classe += ' hoje';
    if (chave === diaSelecionado) classe += ' selecionado';
    dias.push(
      <button key={chave} type="button" className={classe} onClick={() => setDiaSelecionado(chave)}>
        <span className="numero">{dia}</span>
        {doDia.slice(0, 3).map((c) => (
          <span key={c.id} className="evento">{`${c.quando.slice(11, 16)} ${c.pet}`}</span>
        ))}
        {doDia.length > 3 && <span className="evento mais">{`+${doDia.length - 3}`}</span>}
      </button>
    );
  }

  return (
    <>
      <header className="topo">
        <span className="marca">🐾 PetVet Agenda</span>
        <nav role="tablist">
          <button
            type="button"
            className={aba === 'agendar' ? 'aba ativa' : 'aba'}
            role="tab"
            aria-selected={aba === 'agendar'}
            onClick={() => setAba('agendar')}
          >Agendar</button>
          <button
            type="button"
            className={aba === 'consultas' ? 'aba ativa' : 'aba'}
            role="tab"
            aria-selected={aba === 'consultas'}
            onClick={() => setAba('consultas')}
          >Consultas <span className="pilula">{consultas.length}</span></button>
          <a href="#contato" onClick={irContato}>Contato</a>
        </nav>
      </header>

      <section className="hero">
        <h1>Consulta para o seu pet em poucos cliques</h1>
        <p>Escolha o serviço, o dia e o horário. A clínica confirma na hora.</p>
        <button type="button" className="botao" onClick={() => setAba('agendar')}>Agendar agora</button>
      </section>

      <main className="conteudo">
        <p className="aviso" hidden={!aviso}>{aviso}</p>
        <section className="painel" hidden={aba !== 'agendar'}>
          <form className="cartao" onSubmit={enviar}>
            <h2>Nova consulta</h2>
            <label>Nome do tutor<input name="tutor" required placeholder="Ex.: Ana Souza" value={form.tutor} onChange={mudar} /></label>
            <label>Nome do pet<input name="pet" required placeholder="Ex.: Thor" value={form.pet} onChange={mudar} /></label>
            <label>Serviço
              <select name="servico" value={form.servico} onChange={mudar}>
                <option>Consulta geral</option>
                <option>Vacinação</option>
                <option>Banho e tosa</option>
                <option>Exames</option>
              </select>
            </label>
            <label>Data e hora<input name="quando" type="datetime-local" required value={form.quando} onChange={mudar} /></label>
            <button className="botao" type="submit">Confirmar</button>
          </form>
        </section>

        <section className="painel" hidden={aba !== 'consultas'}>
          <section className="cartao">
            <h2>Consultas marcadas <span className="pilula">{consultas.length}</span></h2>
            <div className="cal-cabecalho">
              <button type="button" aria-label="Mês anterior" onClick={() => setMesAtual(new Date(ano, mes - 1, 1))}>&lt;</button>
              <strong>{mesAtual.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</strong>
              <button type="button" aria-label="Próximo mês" onClick={() => setMesAtual(new Date(ano, mes + 1, 1))}>&gt;</button>
              <button type="button" onClick={irHoje}>Hoje</button>
            </div>
            <div className="calendario">
              {DIAS_SEMANA.map((nome) => (
                <div key={nome} className="dia-semana">{nome}</div>
              ))}
              {dias}
            </div>
            <section>
              <h3>{tituloDia}</h3>
              <ul className="lista">
                {doDiaSel.map((c) => (
                  <li key={c.id}>
                    <div>
                      <strong>{c.pet}</strong>
                      {` · ${c.servico}`}
                      <small>{`${c.tutor} — ${c.quando.slice(11, 16)}`}</small>
                    </div>
                    <button title="Cancelar consulta" onClick={() => setConsultas(consultas.filter((x) => x.id !== c.id))}>×</button>
                  </li>
                ))}
              </ul>
              <p className="vazio" hidden={doDiaSel.length > 0}>Nenhuma consulta neste dia.</p>
            </section>
          </section>
        </section>
      </main>

      <section id="contato" className="contato">
        <h2>Contato</h2>
        <div className="contato-grade">
          <div className="cartao">
            <h3>Telefone e WhatsApp</h3>
            <p><a href="tel:+551130000000">(11) 3000-0000</a></p>
            <p><a href="tel:+5511990000000">(11) 99000-0000</a></p>
          </div>
          <div className="cartao">
            <h3>E-mail</h3>
            <p><a href="mailto:contato@petvet.example">contato@petvet.example</a></p>
          </div>
          <div className="cartao">
            <h3>Endereço</h3>
            <p>Rua das Palmeiras, 123 - Centro</p>
            <p>Seg a Sex, 8h às 18h · Sáb, 8h às 12h</p>
          </div>
        </div>
      </section>

      <footer className="rodape">PetVet © 2026 · Projeto de demonstração</footer>
    </>
  );
}
