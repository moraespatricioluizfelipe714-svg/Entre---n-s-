
import { createClient } from
  'https://esm.sh/@supabase/supabase-js@2';

import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY
} from './config.js';

// ======================================
// CONFIGURAÇÃO
// ======================================

const cloudEnabled =
  SUPABASE_URL.startsWith('https://') &&
  !SUPABASE_URL.includes('COLOQUE_AQUI') &&
  !SUPABASE_URL.includes('seuprojeto') &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes('COLOQUE_AQUI') &&
  !SUPABASE_ANON_KEY.includes('sua-chave-publica');

const supabase = cloudEnabled
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const ENTRY_PASSWORD = '14/02/2025';
const TOKEN_STORAGE = 'entre-nos-essay-token';

// ======================================
// PERGUNTAS
// ======================================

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

// ======================================
// GABARITO
// ======================================

const answerKeys = [
  ['mina do condominio', 'seu jorge'],
  ['frango a passarinho', 'frango', 'pure', 'quiabo', 'arroz', 'feijao'],
  ['foco', 'determinacao', 'determinado'],
  ['sucesso', 'financeiro', 'sentimental'],
  ['forma que me trata', 'jeito que me trata', 'cuida da casa', 'dona de casa'],
  ['respeita', 'respeito', 'ouve', 'escuta'],
  ['realizar meus objetivos', 'nao conseguir realizar', 'alcancar meus objetivos'],
  ['empresa de fora', 'empresa estrangeira', 'fora do brasil', 'empresa internacional'],
  ['nao ouve meus conselhos', 'cabeca dura', 'teimosa'],
  ['verdade', 'sinceridade', 'honestidade']
];

// ======================================
// ELEMENTOS
// ======================================

const app = document.querySelector('#app');
const messageBox = document.querySelector('#message');
const warningBox = document.querySelector('#warning');
const adminLink = document.querySelector('#admin-link');

if (!app || !messageBox || !warningBox || !adminLink) {
  throw new Error(
    'Erro no HTML: verifique os elementos #app, #message, #warning e #admin-link.'
  );
}

// ======================================
// ESTADO
// ======================================

let screen = 'home';
let answers1 = Array(5).fill('');
let answers2 = Array(10).fill('');
let essay = '';
let score = null;
let adminUser = null;

// ======================================
// FUNÇÕES AUXILIARES
// ======================================

if (!cloudEnabled) {
  warningBox.textContent =
    'O jogo ainda não está conectado ao Supabase. Configure o arquivo config.js para salvar as respostas.';
  warningBox.classList.remove('hidden');
}

function normalize(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function calculateScore(answers) {
  return answers.reduce((total, answer, index) => {
    const response = normalize(answer);

    const correct = answerKeys[index].some(key =>
      response.includes(normalize(key))
    );

    return total + (correct ? 1 : 0);
  }, 0);
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

function showMessage(text) {
  messageBox.textContent = text;
  messageBox.classList.remove('hidden');
}

function clearMessage() {
  messageBox.textContent = '';
  messageBox.classList.add('hidden');
}

function setBusy(value) {
  document.querySelectorAll('button').forEach(button => {
    button.disabled = value;
  });
}

async function saveSubmission(data) {
  if (!cloudEnabled) {
    throw new Error('Configure o Supabase antes de enviar respostas.');
  }

  const { error } = await supabase
    .from('submissions')
    .insert(data);

  if (error) throw error;
}

// ======================================
// FORMULÁRIOS
// ======================================

function renderQuestions(questions, answers, phase) {
  return `
    <form id="questions-form">
      ${questions.map((question, index) => `
        <div class="question">
          <label for="answer-${index}">
            ${index + 1}. ${question}
          </label>

          <textarea
            id="answer-${index}"
            rows="3"
            required
            placeholder="Escreva sua resposta..."
          >${escapeHTML(answers[index])}</textarea>
        </div>
      `).join('')}

      <button class="primary full" type="submit">
        ${phase === 1 ? 'Enviar respostas' : 'Finalizar desafio'}
      </button>
    </form>
  `;
}

// ======================================
// EXIBIÇÃO DAS TELAS
// ======================================

function render() {
  clearMessage();

  if (screen === 'home') {
    app.innerHTML = `
      <section class="card hero">
        <div class="heart">❤️</div>

        <p class="eyebrow">UM PRESENTE FEITO COM CARINHO</p>

        <h1>Entre Nós</h1>

        <p>
          Uma pequena viagem pela nossa história
          e por tudo que ainda vamos viver.
        </p>

        <h3>Feito especialmente para minha princesa</h3>

        <form id="entry-form">
          <label for="entry-password">
            Nossa data especial é a chave 🔐
          </label>

          <input
            id="entry-password"
            placeholder="DD/MM/AAAA"
            autocomplete="off"
            required
          >

          <button class="primary full" type="submit">
            Entrar na nossa história
          </button>
        </form>
      </section>
    `;

    document.querySelector('#entry-form')
      .addEventListener('submit', event => {
        event.preventDefault();

        const value = document
          .querySelector('#entry-password')
          .value.trim();

        if (value === ENTRY_PASSWORD) {
          screen = 'phase1';
          render();
        } else {
          showMessage('Data incorreta. Tente novamente ❤️');
        }
      });
  }

  if (screen === 'phase1') {
    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">PRIMEIRA FASE</p>
        <h2>Nossa história ❤️</h2>
        <p>Responda com carinho e sinceridade.</p>

        ${renderQuestions(questions1, answers1, 1)}
      </section>
    `;

    document.querySelector('#questions-form')
      .addEventListener('submit', sendPhase1);
  }

  if (screen === 'phase2') {
    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">SEGUNDA FASE</p>
        <h2>Quanto você me conhece? ✨</h2>
        <p>São dez perguntas. Cada resposta vale um ponto.</p>

        ${renderQuestions(questions2, answers2, 2)}
      </section>
    `;

    document.querySelector('#questions-form')
      .addEventListener('submit', sendPhase2);
  }

  if (screen === 'recovery') {
    app.innerHTML = `
      <section class="card result">
        <div class="heart">💌</div>

        <h2>Temos uma etapa extra!</h2>

        <p>
          Você fez <strong>${score}/10</strong>.
          Agora quero conhecer sua versão da nossa história.
        </p>

        <p>
          Escreva uma redação contando como tudo começou,
          os momentos especiais, o que nossa história significa
          para você e o que espera do futuro.
        </p>

        <form id="essay-form">
          <textarea
            id="essay"
            class="essay"
            rows="10"
            required
            placeholder="A nossa história começou..."
          >${escapeHTML(essay)}</textarea>

          <button class="primary full" type="submit">
            Enviar redação para correção
          </button>
        </form>
      </section>
    `;

    document.querySelector('#essay-form')
      .addEventListener('submit', sendEssay);
  }

  if (screen === 'essaySent') {
    app.innerHTML = `
      <section class="card result">
        <div class="heart">💗</div>

        <h2>Redação enviada!</h2>

        <p>
          Agora o Luiz vai ler sua história e corrigir sua redação.
        </p>

        <button id="check-essay" class="primary full">
          Consultar resultado
        </button>
      </section>
    `;

    document.querySelector('#check-essay')
      .addEventListener('click', checkEssay);
  }

  if (screen === 'prize') {
    app.innerHTML = `
      <section class="card result">
        <div class="heart">🎉❤️</div>

        <p class="eyebrow">SURPRESA DESBLOQUEADA</p>

        <h2>Você conseguiu!</h2>

        <div class="paraty">🌴 🌊 ☀️</div>

        <h2>Nosso próximo destino é Paraty!</h2>

        <p>
          Prepare-se para um bate-volta especial.
          Vamos criar novas lembranças e viver
          mais um capítulo da nossa história. ❤️
        </p>
      </section>
    `;
  }

  if (screen === 'admin') {
    renderAdmin();
  }
}

// ======================================
// PRIMEIRA FASE
// ======================================

async function sendPhase1(event) {
  event.preventDefault();

  answers1 = questions1.map((_, index) =>
    document.querySelector(`#answer-${index}`).value.trim()
  );

  if (answers1.some(answer => !answer)) {
    showMessage('Responda todas as perguntas.');
    return;
  }

  setBusy(true);

  try {
    await saveSubmission({
      type: 'phase1',
      answers: answers1,
      status: 'received'
    });

    screen = 'phase2';
    render();
  } catch (error) {
    showMessage(`Erro ao salvar: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

// ======================================
// SEGUNDA FASE
// ======================================

async function sendPhase2(event) {
  event.preventDefault();

  answers2 = questions2.map((_, index) =>
    document.querySelector(`#answer-${index}`).value.trim()
  );

  if (answers2.some(answer => !answer)) {
    showMessage('Responda às dez perguntas.');
    return;
  }

  score = calculateScore(answers2);

  setBusy(true);

  try {
    await saveSubmission({
      type: 'phase2',
      answers: answers2,
      score,
      status: score >= 7 ? 'passed' : 'recovery'
    });

    screen = score >= 7 ? 'prize' : 'recovery';
    render();
  } catch (error) {
    showMessage(`Erro ao salvar: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

// ======================================
// REDAÇÃO DE RECUPERAÇÃO
// ======================================

async function sendEssay(event) {
  event.preventDefault();

  essay = document.querySelector('#essay').value.trim();

  if (essay.length < 80) {
    showMessage('Escreva pelo menos 80 caracteres.');
    return;
  }

  if (!window.crypto?.randomUUID) {
    showMessage('Seu navegador não oferece suporte ao envio seguro.');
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

    localStorage.setItem(TOKEN_STORAGE, token);

    screen = 'essaySent';
    render();
  } catch (error) {
    showMessage(`Não foi possível enviar: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

// ======================================
// CONSULTA DA REDAÇÃO
// ======================================

async function checkEssay() {
  if (!cloudEnabled) {
    showMessage('Configure o Supabase para consultar o resultado.');
    return;
  }

  const token = localStorage.getItem(TOKEN_STORAGE);

  if (!token) {
    showMessage('Use o mesmo aparelho e navegador em que a redação foi enviada.');
    return;
  }

  setBusy(true);

  try {
    const { data, error } = await supabase.rpc(
      'check_essay_status',
      { p_token: token }
    );

    if (error) throw error;

    if (data?.status === 'approved') {
      screen = 'prize';
      render();
    } else if (data?.status === 'not_approved') {
      showMessage('Sua redação ainda não alcançou a nota necessária. ❤️');
    } else {
      showMessage('Sua redação ainda está aguardando correção. ❤️');
    }
  } catch (error) {
    showMessage(`Erro ao consultar: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

// ======================================
// PAINEL ADMINISTRATIVO
// ======================================

async function renderAdmin() {
  if (!adminUser) {
    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">ÁREA PRIVADA 🔐</p>
        <h2>Painel reservado</h2>

        <form id="admin-login">
          <label for="admin-email">E-mail administrativo</label>
          <input id="admin-email" type="email" required>

          <label for="admin-password">Senha administrativa</label>
          <input id="admin-password" type="password" required>

          <button class="primary full" type="submit">
            Entrar no painel
          </button>
        </form>
      </section>
    `;

    document.querySelector('#admin-login')
      .addEventListener('submit', loginAdmin);

    return;
  }

  app.innerHTML = `
    <section class="card">
      <p class="eyebrow">ÁREA PRIVADA 🔐</p>
      <h2>Painel administrativo</h2>

      <div class="admin-actions">
        <button id="refresh" class="secondary">
          Atualizar respostas
        </button>

        <button id="logout" class="secondary">
          Sair
        </button>
      </div>

      <div id="submissions">Carregando respostas...</div>
    </section>
  `;

  document.querySelector('#refresh')
    .addEventListener('click', loadRows);

  document.querySelector('#logout')
    .addEventListener('click', logout);

  await loadRows();
}

// ======================================
// LOGIN
// ======================================

async function loginAdmin(event) {
  event.preventDefault();

  if (!cloudEnabled) {
    showMessage('Configure o Supabase primeiro.');
    return;
  }

  const email = document.querySelector('#admin-email').value;
  const password = document.querySelector('#admin-password').value;

  setBusy(true);

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      throw new Error('Não foi possível identificar a conta.');
    }

    adminUser = userData.user;

    const { data: adminRecord, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', adminUser.id)
      .maybeSingle();

    if (adminError || !adminRecord) {
      await supabase.auth.signOut();
      adminUser = null;

      throw new Error('Esta conta não está autorizada a acessar o painel.');
    }

    screen = 'admin';
    render();
  } catch (error) {
    showMessage(error.message || 'Não foi possível entrar.');
  } finally {
    setBusy(false);
  }
}

// ======================================
// CARREGAR RESPOSTAS
// ======================================

async function loadRows() {
  if (!adminUser) return;

  const area = document.querySelector('#submissions');

  if (!area) return;

  area.textContent = 'Carregando respostas...';

  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    area.textContent = `Erro ao carregar: ${error.message}`;
    return;
  }

  const submissions = data ?? [];

  if (!submissions.length) {
    area.textContent = 'Nenhuma resposta recebida ainda.';
    return;
  }

  area.innerHTML = submissions.map(item => {
    const date = new Date(item.created_at).toLocaleString('pt-BR');

    const title = item.type === 'phase1'
      ? 'Primeira fase — Nossa história'
      : item.type === 'phase2'
        ? `Segunda fase — Nota automática: ${item.score}/10`
        : 'Redação de recuperação';

    const answersHTML = Array.isArray(item.answers)
      ? item.answers.map((answer, index) => {
          const question = item.type === 'phase1'
            ? questions1[index]
            : questions2[index];

          if (!question) return '';

          return `
            <div class="answer">
              <strong>${escapeHTML(question)}</strong>
              <p>${escapeHTML(answer)}</p>
            </div>
          `;
        }).join('')
      : '';

    const essayHTML = item.essay ? `
      <h4>Redação enviada:</h4>

      <p class="essay-text">${escapeHTML(item.essay)}</p>

      <label for="grade-${item.id}">
        Nota da redação (0 a 10)
      </label>

      <input
        id="grade-${item.id}"
        type="number"
        min="0"
        max="10"
        step="0.1"
        value="${item.grade ?? ''}"
      >

      <button
        class="primary full grade-button"
        data-id="${item.id}"
      >
        Salvar nota e resultado
      </button>

      <p>Status: <strong>${escapeHTML(item.status)}</strong></p>
    ` : '';

    return `
      <article class="submission">
        <h3>${title}</h3>
        <small>${escapeHTML(date)}</small>
        ${answersHTML}
        ${essayHTML}
      </article>
    `;
  }).join('');

  document.querySelectorAll('.grade-button').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.id;
      const input = document.querySelector(`#grade-${id}`);

      gradeEssay(id, input.value);
    });
  });
}

// ======================================
// CORRIGIR REDAÇÃO
// ======================================

async function gradeEssay(id, grade) {
  const value = Number(grade);

  if (
    grade === '' ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 10
  ) {
    showMessage('Digite uma nota entre 0 e 10.');
    return;
  }

  const status = value >= 7 ? 'approved' : 'not_approved';

  setBusy(true);

  try {
    const { error } = await supabase
      .from('submissions')
      .update({
        grade: value,
        status
      })
      .eq('id', id);

    if (error) throw error;

    showMessage(
      value >= 7
        ? 'Nota salva! A surpresa foi desbloqueada. ❤️'
        : 'Nota salva. A redação ainda não foi aprovada.'
    );

    await loadRows();
  } catch (error) {
    showMessage(`Erro ao salvar a nota: ${error.message}`);
  } finally {
    setBusy(false);
  }
}

// ======================================
// SAIR DO PAINEL
// ======================================

async function logout() {
  await supabase.auth.signOut();

  adminUser = null;
  screen = 'home';

  render();
}

// ======================================
// BOTÃO DA ÁREA ADMINISTRATIVA
// ======================================

adminLink.addEventListener('click', () => {
  screen = 'admin';
  render();
});

// ======================================
// RESTAURAR SESSÃO ADMINISTRATIVA
// ======================================

if (cloudEnabled) {
  supabase.auth.getSession().then(async ({ data, error }) => {
    if (error || !data.session) return;

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) return;

    const user = userData.user;

    const { data: adminRecord, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!adminError && adminRecord) {
      adminUser = user;
      screen = 'admin';
      render();
    } else {
      await supabase.auth.signOut();
      adminUser = null;
    }
  });
}

// ======================================
// INICIAR JOGO
// ======================================

render();

