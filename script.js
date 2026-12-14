// ===== Настройки =====
const API = "https://dummyjson.com/quotes?limit=0"; // limit=0 возвращает все цитаты одним запросом
const ROUNDS = 10;
const MAX_LENGTH = 150; // длинные цитаты неудобно читать в игре
const BEST_KEY = "guess-author-best";
const PAGE_SIZE = 20; // сколько цитат показывать за раз в просмотре

// Запасные цитаты на случай, если API недоступен
const FALLBACK = [
  { quote: "Knowledge is power.", author: "Francis Bacon" },
  { quote: "I think, therefore I am.", author: "René Descartes" },
  { quote: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
  { quote: "Well begun is half done.", author: "Aristotle" },
  { quote: "The only thing we have to fear is fear itself.", author: "Franklin D. Roosevelt" },
  { quote: "To be, or not to be, that is the question.", author: "William Shakespeare" },
  { quote: "Be the change that you wish to see in the world.", author: "Mahatma Gandhi" },
  { quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { quote: "The unexamined life is not worth living.", author: "Socrates" },
  { quote: "I came, I saw, I conquered.", author: "Julius Caesar" },
  { quote: "That which does not kill us makes us stronger.", author: "Friedrich Nietzsche" },
  { quote: "Imagination is more important than knowledge.", author: "Albert Einstein" },
  { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
];

// ===== Элементы =====
const $ = (id) => document.getElementById(id);
const el = {
  start: $("start"), game: $("game"), result: $("result"), browse: $("browse"),
  browseBtn: $("browseBtn"), backBtn: $("backBtn"), moreBtn: $("moreBtn"),
  search: $("search"), count: $("count"), quoteList: $("quoteList"),
  playBtn: $("playBtn"), againBtn: $("againBtn"), nextBtn: $("nextBtn"),
  loadNote: $("loadNote"), best: $("best"),
  progress: $("progress"), score: $("score"), streak: $("streak"), barFill: $("barFill"),
  question: $("question"), options: $("options"), feedback: $("feedback"),
  resultTitle: $("resultTitle"), resultText: $("resultText"), resultBest: $("resultBest"),
};

// ===== Состояние =====
let pool = [];
let questions = [];
let idx = 0;
let score = 0;
let streak = 0;
let locked = false;

// ===== Загрузка цитат из API =====
async function loadPool() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(API, { signal: controller.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    const list = data.quotes.filter((q) => q.quote.length <= MAX_LENGTH);
    if (new Set(list.map((q) => q.author)).size < ROUNDS) throw new Error("мало данных");
    pool = list;
    setNote(`Загружено цитат: ${list.length}`);
  } catch (err) {
    const reason = err.name === "AbortError" ? "сервер не ответил за 15 с" : err.message;
    pool = FALLBACK;
    setNote(`API недоступен (${reason}). Играем со встроенными цитатами.`, true);
  } finally {
    clearTimeout(timer);
    el.playBtn.disabled = false;
    el.browseBtn.disabled = false;
  }
}

function setNote(text, isError = false) {
  el.loadNote.textContent = text;
  el.loadNote.classList.toggle("error", isError);
}

// ===== Подготовка вопросов =====
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuestions() {
  const authors = [...new Set(pool.map((q) => q.author))];
  const used = new Set();
  const result = [];
  for (const q of shuffle([...pool])) {
    if (used.has(q.author)) continue; // у каждого автора максимум один вопрос
    used.add(q.author);
    const wrong = shuffle(authors.filter((a) => a !== q.author)).slice(0, 3);
    result.push({ quote: q.quote, correct: q.author, options: shuffle([q.author, ...wrong]) });
    if (result.length === ROUNDS) break;
  }
  return result;
}

// ===== Игра =====
function show(section) {
  [el.start, el.game, el.result, el.browse].forEach((s) => (s.hidden = s !== section));
}

function startGame() {
  questions = buildQuestions();
  idx = 0;
  score = 0;
  streak = 0;
  show(el.game);
  showQuestion();
}

function showQuestion() {
  const q = questions[idx];
  locked = false;
  el.progress.textContent = `Вопрос ${idx + 1} из ${questions.length}`;
  el.score.textContent = `Очки: ${score}`;
  el.streak.textContent = `Серия: ${streak}`;
  el.barFill.style.width = `${(idx / questions.length) * 100}%`;
  el.question.textContent = q.quote;
  el.feedback.textContent = "";
  el.feedback.className = "feedback";
  el.nextBtn.hidden = true;

  el.options.innerHTML = "";
  q.options.forEach((name, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const key = document.createElement("span");
    key.className = "key";
    key.textContent = i + 1;
    const label = document.createElement("span");
    label.textContent = name;
    btn.append(key, label);
    btn.addEventListener("click", () => answer(btn, name));
    el.options.appendChild(btn);
  });
}

function answer(button, name) {
  if (locked) return;
  locked = true;
  const q = questions[idx];
  const right = name === q.correct;

  [...el.options.children].forEach((b) => {
    b.disabled = true;
    if (b.lastChild.textContent === q.correct) b.classList.add("correct");
  });

  if (right) {
    score++;
    streak++;
    el.feedback.textContent = "Верно!";
    el.feedback.classList.add("ok");
  } else {
    streak = 0;
    button.classList.add("wrong");
    el.feedback.textContent = `Не угадали. Это сказал(а): ${q.correct}`;
    el.feedback.classList.add("bad");
  }
  el.score.textContent = `Очки: ${score}`;
  el.streak.textContent = `Серия: ${streak}`;
  el.nextBtn.textContent = idx === questions.length - 1 ? "Результат" : "Далее";
  el.nextBtn.hidden = false;
  el.nextBtn.focus();
}

function next() {
  idx++;
  if (idx < questions.length) showQuestion();
  else finish();
}

// ===== Просмотр цитат =====
let filtered = [];  // цитаты, подходящие под поиск
let shown = 0;      // сколько уже выведено на экран

function openBrowse() {
  el.search.value = "";
  applySearch();
  show(el.browse);
  el.search.focus();
}

// Фильтрация по тексту цитаты или имени автора
function applySearch() {
  const text = el.search.value.trim().toLowerCase();
  filtered = pool.filter(
    (q) => q.quote.toLowerCase().includes(text) || q.author.toLowerCase().includes(text)
  );
  el.quoteList.textContent = "";
  shown = 0;
  el.count.textContent = filtered.length ? `Найдено цитат: ${filtered.length}` : "Ничего не найдено";
  showMore();
}

// Добавляет следующую порцию цитат в список
function showMore() {
  const frag = document.createDocumentFragment();
  filtered.slice(shown, shown + PAGE_SIZE).forEach((q) => {
    const li = document.createElement("li");
    const text = document.createElement("blockquote");
    text.textContent = q.quote;
    const author = document.createElement("cite");
    author.textContent = q.author;
    li.append(text, author);
    frag.appendChild(li);
  });
  el.quoteList.appendChild(frag);
  shown = Math.min(shown + PAGE_SIZE, filtered.length);
  el.moreBtn.hidden = shown >= filtered.length;
}

// ===== Результат и рекорд =====
function getBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}
function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch { /* localStorage может быть недоступен */ }
}

function finish() {
  const total = questions.length;
  const prev = getBest();
  const isRecord = score > prev;
  if (isRecord) saveBest(score);

  el.resultTitle.textContent =
    score >= total * 0.9 ? "Знаток цитат!" : score >= total * 0.6 ? "Хороший результат" : "Есть куда расти";
  el.resultText.textContent = `Вы угадали ${score} из ${total}`;
  el.resultBest.textContent = isRecord ? "Новый рекорд! 🎉" : `Рекорд: ${prev} из ${ROUNDS}`;
  show(el.result);
  showBest();
}

function showBest() {
  const best = getBest();
  el.best.textContent = best ? `Ваш рекорд: ${best} из ${ROUNDS}` : "";
}

// ===== События =====
el.playBtn.addEventListener("click", startGame);
el.againBtn.addEventListener("click", startGame);
el.nextBtn.addEventListener("click", next);
el.browseBtn.addEventListener("click", openBrowse);
el.backBtn.addEventListener("click", () => show(el.start));
el.moreBtn.addEventListener("click", showMore);
el.search.addEventListener("input", applySearch);

// Клавиши 1-4 выбирают вариант, Enter переходит дальше
document.addEventListener("keydown", (e) => {
  if (el.game.hidden) return;
  if (!locked && e.key >= "1" && e.key <= "4") {
    const btn = el.options.children[Number(e.key) - 1];
    if (btn) btn.click();
  }
});

// ===== Старт =====
showBest();
loadPool();
