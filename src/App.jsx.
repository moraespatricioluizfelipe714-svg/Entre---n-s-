import React, { useEffect, useState } from 'react';
import { supabase, cloudEnabled } from './supabase';

const PASSWORD = '14/02/2025';

const questions1 = [
  'No nosso primeiro encontro, o que chamou mais a sua atenção?',
  'O que eu faço que agrada você?',
  'Cite 8 coisas em que eu sou bom.',
  'Se você pudesse tirar algum defeito meu, qual seria?',
  'Cite 5 qualidades e virtudes em mim.'
];

const questions2 = [
  'Qual é a minha música favorita?',
  'Qual é a minha comida favorita?',
  'Qual é a minha maior qualidade?',
  'Qual é o meu maior sonho?',
  'O que eu mais gosto em você?',
  'O que mais me deixa feliz?',
  'Qual é o meu maior medo?',
  'Qual é o meu maior objetivo profissional?',
  'O que eu não gosto em você?',
  'O que eu mais valorizo em um relacionamento?'
];

const answerKeys = [
  ['mina do condomínio', 'seu jorge'],
  ['frango a passarinho', 'frango', 'purê', 'pure', 'quiabo', 'arroz', 'feijão'],
  ['foco', 'determinação', 'determinado'],
  ['sucesso', 'financeiro', 'sentimental'],
  ['forma que me trata', 'jeito que me trata', 'cuida da casa', 'dona de casa'],
  ['respeita', 'respeito', 'ouve', 'escuta'],
  ['realizar meus objetivos', 'não conseguir realizar', 'nao conseguir realizar', 'alcançar meus objetivos'],
  ['empresa de fora', 'empresa estrangeira', 'fora do brasil', 'empresa internacional'],
  ['não ouve meus conselhos', 'nao ouve meus conselhos', 'cabeça dura', 'cabeca dura', 'teimosa'],
  ['verdade', 'sinceridade', 'honestidade']
];

function normalize(value = '') {
  return value.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function calculateScore(answers) {
  return answers.reduce((total, answer, index) => {
    const text = normalize(answer);
    const keys = answerKeys[index];
    const correct = keys.some(key => text.includes(normalize(key)));
    return total + (correct ? 1 : 0);
  }, 0);
}

function App() {
  const [screen, setScreen] = useState('home');
  const [password, setPassword] = useState('');
  const [answers1, setAnswers1] = useState(Array(5).fill(''));
  const [answers2, setAnswers2] = useState(Array(10).fill(''));
  const [essay, setEssay] = useState('');
  const [score, setScore] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [email, setEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (!cloudEnabled) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      setAdmin(data.session?.user || null);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAdmin(session?.user || null);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (admin) loadRows();
  }, [admin]);

  async function saveSubmission(data) {
    if (!cloudEnabled) {
      const old = JSON.parse(localStorage.getItem('entre-nos-data') || '[]');
      old.unshift({
        ...data,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString()
      });
      localStorage.setItem('entre-nos-data', JSON.stringify(old));
      return;
    }

    const { error } = await supabase.from('submissions').insert(data);
    if (error) throw error;
  }

  function enter(e) {
    e.preventDefault();
    if (password === PASSWORD) {
      setScreen('phase1');
      setMessage('');
    } else {
      setMessage('Senha incorreta. Tente novamente ❤️');
    }
  }

  async function sendPhase1(e) {
    e.preventDefault();
    if (answers1.some(a => !a.trim())) {
      setMessage('Responda todas as perguntas antes de continuar.');
      return;
    }

    setBusy(true);
    try {
      await saveSubmission({ type: 'phase1', answers: answers1, status: 'received' });
      setScreen('phase2');
      setMessage('');
    } catch (error) {
      setMessage('Erro ao salvar respostas: ' + error.message);
    } finally {
      setBusy(false);
    }
  }

  async function sendPhase2(e) {
    e.preventDefault();
    if (answers2.some(a => !a.trim())) {
      setMessage('Responda às dez perguntas antes de continuar.');
      return;
    }

    const result = calculateScore(answers2);
    setBusy(true);
    try {
      await saveSubmission({
        type: 'phase2',
        answers: answers2,
        score: result,
        status: result >= 7 ? 'passed' : 'recovery'
      });
      setScore(result);
      setScreen(result >= 7 ? 'prize' : 'recovery');
      setMessage('');
    } catch (error) {
      setMessage('Erro ao salvar: ' + error.message);
    } finally {
      setBusy(false);
    }
  }

  async function sendEssay(e) {
    e.preventDefault();
    if (essay.trim().length < 80) {
      setMessage('Escreva pelo menos 80 caracteres contando a história de vocês.');
      return;
    }

    const token = crypto.randomUUID();
    setBusy(true);
    try {
      await saveSubmission({
        type: 'essay',
        essay,
        access_token: token,
        status: 'awaiting_review'
      });
      localStorage.setItem('entre-nos-essay-token', token);
      setScreen('essaySent');
      setMessage('');
    } catch (error) {
      setMessage('Não foi possível enviar: ' + error.message);
    } finally {
      setBusy(false);
    }
  }

  async function checkEssay() {
    if (!cloudEnabled) {
      setMessage('A consulta online precisa do banco de dados configurado.');
      return;
    }

    const token = localStorage.getItem('entre-nos-essay-token');
    if (!token) {
      setMessage('Não encontramos sua redação neste dispositivo.');
      return;
    }

    setBusy(true);
    const { data, error } = await supabase.rpc('check_essay_status', { p_token: token });
    setBusy(false);

    if (error) {
      setMessage('Não foi possível consultar o resultado.');
      return;
    }

    if (data?.status === 'approved') {
      setScreen('prize');
    } else if (data?.status === 'not_approved') {
      setMessage('Sua redação ainda não alcançou a nota necessária. Converse com o Luiz. ❤️');
    } else {
      setMessage('Sua redação ainda está aguardando correção. ❤️');
    }
  }

  async function loginAdmin(e) {
    e.preventDefault();
    if (!cloudEnabled) {
      setMessage('Configure o Supabase para acessar o painel online.');
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: adminPassword
    });
    setBusy(false);

    if (error) setMessage('E-mail ou senha administrativa incorretos.');
    else setMessage('');
  }

  async function loadRows() {
    if (!cloudEnabled || !admin) return;
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) setMessage('Erro ao carregar respostas. Verifique a configuração de administrador.');
    else setRows(data || []);
  }

  async function gradeEssay(id, grade) {
    const value = Number(grade);
    if (value < 0 || value > 10 || Number.isNaN(value)) {
      setMessage('Digite uma nota entre 0 e 10.');
      return;
    }

    const status = value >= 7 ? 'approved' : 'not_approved';
    const { error } = await supabase
      .from('submissions')
      .update({ grade: value, status })
      .eq('id', id);

    if (error) {
      setMessage('Não foi possível salvar a nota. Verifique se sua conta tem permissão administrativa.');
    } else {
      setMessage(value >= 7
        ? 'Nota salva! Ela foi aprovada na recuperação. ❤️'
        : 'Nota salva. A recuperação ainda não foi concluída.'
      );
      loadRows();
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdmin(null);
    setScreen('home');
  }

  const questionForm = (questions, answers, setAnswers, submit, buttonText) => (
    <form onSubmit={submit}>
      {questions.map((question, index) => (
        <div className="question" key={index}>
          <label>{index + 1}. {question}</label>
          <textarea
            rows="3"
            value={answers[index]}
            onChange={e => setAnswers(old =>
              old.map((value, i) => i === index ? e.target.value : value)
            )}
            placeholder="Escreva sua resposta..."
            required
          />
        </div>
      ))}
      <button className="primary full" disabled={busy}>
        {busy ? 'Salvando...' : buttonText}
      </button>
    </form>
  );

  return (
    <main className="app">
      <header className="header">
        <div className="logo">❤️ Entre Nós</div>
        <button className="admin-link" onClick={() => {
          setScreen('admin');
          setMessage('');
        }}>
          Área reservada
        </button>
      </header>

      <section className="container">
        {screen === 'home' && (
          <div className="card hero">
            <div className="heart">❤️</div>
            <p className="eyebrow">UM PRESENTE FEITO COM CARINHO</p>
            <h1>Entre Nós</h1>
            <p>Uma pequena viagem pela nossa história e por tudo que ainda vamos viver.</p>
            <h3>Feito especialmente para minha princesa</h3>
            <form onSubmit={enter}>
              <label>Nossa data especial é a chave 🔐</label>
              <input
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="DD/MM/AAAA"
                required
              />
              <button className="primary full">Entrar na nossa história</button>
            </form>
          </div>
        )}

        {screen === 'phase1' && (
          <div className="card">
            <p className="eyebrow">PRIMEIRA FASE</p>
            <h2>Nossa história ❤️</h2>
            <p>Responda com carinho e sinceridade.</p>
            {questionForm(questions1, answers1, setAnswers1, sendPhase1, 'Enviar respostas')}
          </div>
        )}

        {screen === 'phase2' && (
          <div className="card">
            <p className="eyebrow">SEGUNDA FASE</p>
            <h2>Quanto você me conhece? ✨</h2>
            <p>São dez perguntas. Cada resposta vale um ponto.</p>
            {questionForm(questions2, answers2, setAnswers2, sendPhase2, 'Finalizar desafio')}
          </div>
        )}

        {screen === 'recovery' && (
          <div className="card result">
            <div className="heart">💌</div>
            <h2>Temos uma etapa extra!</h2>
            <p>Você fez <strong>{score}/10</strong>. Agora quero conhecer sua versão da nossa história.</p>
            <p>Escreva uma redação contando como tudo começou, os momentos especiais, o que nossa história significa para você e o que espera do futuro.</p>
            <form onSubmit={sendEssay}>
              <textarea
                className="essay"
                rows="10"
                value={essay}
                onChange={e => setEssay(e.target.value)}
                placeholder="A nossa história começou..."
                required
              />
              <button className="primary full" disabled={busy}>
                {busy ? 'Enviando...' : 'Enviar redação para correção'}
              </button>
            </form>
          </div>
        )}

        {screen === 'essaySent' && (
          <div className="card result">
            <div className="heart">💗</div>
            <h2>Redação enviada!</h2>
            <p>Agora o Luiz vai ler sua história e corrigir sua redação.</p>
            <button className="primary full" onClick={checkEssay} disabled={busy}>
              {busy ? 'Consultando...' : 'Consultar resultado'}
            </button>
          </div>
        )}

        {screen === 'prize' && (
          <div className="card result">
            <div className="heart">🎉❤️</div>
            <p className="eyebrow">SURPRESA DESBLOQUEADA</p>
            <h2>Você conseguiu!</h2>
            <div className="paraty">🌴 🌊 ☀️</div>
            <h2>Nosso próximo destino é Paraty!</h2>
            <p>Prepare-se para um bate-volta especial. Vamos criar novas lembranças e viver mais um capítulo da nossa história. ❤️</p>
          </div>
        )}

        {screen === 'admin' && (
          <div className="card">
            <p className="eyebrow">ÁREA PRIVADA 🔐</p>
            <h2>Painel secreto</h2>
            {!admin ? (
              <form onSubmit={loginAdmin}>
                <label>E-mail administrativo</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Seu e-mail"
                  required
                />
                <label>Senha administrativa</label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={e => setAdminPassword(e.target.value)}
                  placeholder="Sua senha"
                  required
                />
                <button className="primary full" disabled={busy}>
                  {busy ? 'Entrando...' : 'Entrar no painel'}
                </button>
              </form>
            ) : (
              <>
                <div className="admin-actions">
                  <button className="secondary" onClick={loadRows}>Atualizar respostas</button>
                  <button className="secondary" onClick={logout}>Sair</button>
                </div>
                {rows.length === 0 && <p>Nenhuma resposta recebida ainda.</p>}
                {rows.map(item => (
                  <Submission key={item.id} item={item} onGrade={gradeEssay} />
                ))}
              </>
            )}
          </div>
        )}

        {message && <p className="message" role="status">{message}</p>}
      </section>
      <footer>Feito com carinho ❤️</footer>
    </main>
  );
}

function Submission({ item, onGrade }) {
  const [grade, setGrade] = useState(item.grade ?? '');
  const date = new Date(item.created_at).toLocaleString('pt-BR');
  const title = item.type === 'phase1'
    ? 'Primeira fase — Nossa história'
    : item.type === 'phase2'
      ? `Segunda fase — Nota automática: ${item.score}/10`
      : 'Redação de recuperação';

  return (
    <article className="submission">
      <h3>{title}</h3>
      <small>{date}</small>
      {item.answers && item.answers.map((answer, i) => (
        <div className="answer" key={i}>
          <strong>{item.type === 'phase1' ? questions1[i] : questions2[i]}</strong>
          <p>{answer}</p>
        </div>
      ))}
      {item.essay && (
        <>
          <h4>Redação enviada:</h4>
          <p className="essay-text">{item.essay}</p>
          <label>Nota da redação (0 a 10)</label>
          <input
            type="number"
            min="0"
            max="10"
            step="0.1"
            value={grade}
            onChange={e => setGrade(e.target.value)}
          />
          <button className="primary full" onClick={() => onGrade(item.id, grade)}>
            Salvar nota e resultado
          </button>
          <p>Status: <strong>{item.status}</strong></p>
        </>
      )}
    </article>
  );
}

export default App;
