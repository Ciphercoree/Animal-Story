const $ = id => document.getElementById(id);
const FRIENDS = {
  panda:    { name: "Panda",    about: "Looks closer when others look away." },
  croc:     { name: "Croc",     about: "Many teeth. One joke." },
  kitten:   { name: "Kitten",   about: "Has to know what is so funny." },
  elephant: { name: "Elephant", about: "Can turn any puddle into a fountain." },
  tiger:    { name: "Tiger",    about: "Brave, about one nose at a time." },
  rhino:    { name: "Rhino",    about: "Always the last to leave the rain." }
};
if (!FRIENDS[prefs.friend]) prefs.friend = "panda";
const form = $("prefsForm");

// Build the friend cards and the matching choices in the preferences panel.
$("cast").innerHTML = Object.entries(FRIENDS).map(([id, f]) => `
  <button class="pal" type="button" data-friend="${id}">
    <img src="story-images/friend-${id}.webp" width="320" height="320" loading="lazy" alt="">
    <span><strong>${f.name}</strong><span>${f.about}</span><span class="pick">Your friend</span></span>
  </button>`).join("");
$("friendChoice").innerHTML = Object.entries(FRIENDS).map(([id, f]) => `
  <label><input type="radio" name="friend" value="${id}"><span><img src="story-images/friend-${id}.webp" width="320" height="320" alt="">${f.name}</span></label>`).join("");

// ----- Preferences -----
function show() {
  paint();
  for (const key of ["name", "theme", "size", "friend", "motion", "contrast", "space", "speed"]) form.elements[key].value = prefs[key];
  const reader = prefs.name.trim();
  $("forReader").textContent = reader ? `This one is for you, ${reader}. ` : "";
  $("theEnd").textContent = reader ? `The end. Goodnight, ${reader}.` : "The end.";
  document.querySelectorAll(".pal").forEach(b => b.setAttribute("aria-pressed", b.dataset.friend === prefs.friend));
  $("guidePic").src = `story-images/friend-${prefs.friend}.webp`;
}
function save(changes) {
  prefs = { ...prefs, ...changes };
  try { localStorage.setItem("croc-prefs", JSON.stringify(prefs)); } catch { /* still works for this visit */ }
  show();
}
form.addEventListener("input", e => save({ [e.target.name]: e.target.value }));
$("cast").addEventListener("click", e => {
  const card = e.target.closest(".pal");
  if (!card) return;
  save({ friend: card.dataset.friend });
  earn("friend");
});
$("openPrefs").addEventListener("click", () => $("prefs").showModal());
$("reset").addEventListener("click", () => save(DEFAULTS));
$("prefs").addEventListener("click", e => { if (e.target === $("prefs")) $("prefs").close(); });

// ----- Apple game: the guessing game from game.html, with apples -----
let secret, tries;
const say = text => { $("hint").textContent = text; };
function newGame() {
  secret = Math.floor(Math.random() * 10) + 1;
  tries = 0;
  $("apples").innerHTML = Array.from({ length: 10 }, (_, i) => `
    <button class="apple" type="button" data-n="${i + 1}" aria-label="Apple ${i + 1}">
      <svg viewBox="0 0 100 110" aria-hidden="true">
        <path d="M50 32C36 20 8 24 8 58c0 28 20 48 32 48 5 0 7-2 10-2s5 2 10 2c12 0 32-20 32-48 0-34-28-38-42-26z" fill="#c4262e"/>
        <path d="M76 30c10 28-4 62-36 75 5 1 7-1 10-1s5 2 10 2c12 0 32-20 32-48 0-16-7-25-16-28z" fill="#961a24"/>
        <path d="M20 54c0-10 5-17 13-18" fill="none" stroke="#ff9a8c" stroke-width="6" stroke-linecap="round"/>
        <path d="M50 34c0-12 2-20 8-28" fill="none" stroke="#6b4423" stroke-width="6" stroke-linecap="round"/>
        <path d="M56 20c8-14 24-14 32-10-4 12-18 18-32 10z" fill="#5a9a2f"/>
      </svg><b>${i + 1}</b>
    </button>`).join("");
  say("I think I saw it roll under one of these. Where shall we look first?");
}
$("apples").addEventListener("click", e => {
  const apple = e.target.closest(".apple");
  if (!apple || apple.disabled) return;
  const n = Number(apple.dataset.n);
  const all = [...document.querySelectorAll(".apple")];
  tries++;
  if (n === secret) {
    all.forEach(a => { a.disabled = true; });
    apple.classList.add("found");
    earn("pip");
    say(tries === 1 ? "First try! How did you know?" : `You found it in ${tries} tries!`);
    $("again").focus({ preventScroll: true });
    return;
  }
  const low = n < secret;
  all.forEach(a => { if (low ? a.dataset.n <= n : a.dataset.n >= n) a.disabled = true; });
  say(low ? `Not ${n}. Try a bigger number.` : `Not ${n}. Try a smaller number.`);
  all.find(a => !a.disabled).focus({ preventScroll: true });
});
$("again").addEventListener("click", newGame);


// ----- Stickers: small rewards, remembered in this browser -----
const STICKERS = {
  friend: { name: "Good company", how: "Choose a friend", pic: "panda" },
  story:  { name: "Bookworm",     how: "Read the book to the end", pic: "croc" },
  pip:    { name: "Pip finder",   how: "Find the pip in the apple game", pic: "kitten" },
  quiz:   { name: "Good memory",  how: "Finish the quiz", pic: "elephant" },
  pairs:  { name: "Sharp eyes",   how: "Find all the pairs", pic: "tiger" },
  card:   { name: "Letter writer", how: "Save or share a postcard", pic: "rhino" }
};
let stickers = [];
try { stickers = (JSON.parse(localStorage.getItem("croc-stickers")) ?? []).filter(id => STICKERS[id]); } catch { /* start with none */ }

function showStickers() {
  const total = Object.keys(STICKERS).length;
  $("certificate").hidden = stickers.length < total;
  $("stickerCount").textContent = stickers.length === total
    ? "You have every sticker. Croc is very proud of you."
    : `You have ${stickers.length} of ${total}.`;
  $("stickerList").innerHTML = Object.entries(STICKERS).map(([id, s]) => {
    const got = stickers.includes(id);
    return `<li class="${got ? "got" : ""}"><img src="story-images/friend-${s.pic}.webp" width="320" height="320" loading="lazy" alt="">
      <strong>${s.name}</strong><span>${got ? "Collected" : s.how}</span></li>`;
  }).join("");
}
function earn(id) {
  if (stickers.includes(id)) return;
  stickers.push(id);
  try { localStorage.setItem("croc-stickers", JSON.stringify(stickers)); } catch { /* kept for this visit */ }
  showStickers();
  toast(`New sticker: ${STICKERS[id].name}`);
}

let toastTimer;
function toast(text) {
  // An open dialog covers the page, so put the message inside it
  (document.querySelector("dialog[open]") ?? document.body).append($("toast"));
  $("toast").textContent = text;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $("toast").hidden = true; }, 4000);
}

// ----- Book: the same story, one page at a time -----
// The pages are read from the story on this page, so the words live in one place only.
const pages = [...document.querySelectorAll("[data-page]")].map(part => ({
  title: part.querySelector("h1, h2").textContent,
  image: part.querySelector("img"),
  words: [...part.querySelectorAll("p")]
}));
let page = 0;

function showPage(turn = 0) {
  page = Math.min(pages.length - 1, Math.max(0, page + turn));
  const { title, image, words } = pages[page];
  const text = document.createElement("div");
  const heading = document.createElement("h2");
  heading.textContent = title;
  heading.tabIndex = -1;
  text.append(heading, ...words.map(w => {
    const p = document.createElement("p");
    // Each word gets its own span, so it can light up and be tapped
    p.append(...w.textContent.split(/(\s+)/).map(bit => {
      if (!bit.trim()) return bit;
      const word = document.createElement("span");
      word.className = "word";
      word.textContent = bit;
      return word;
    }));
    p.className = w.className;
    return p;
  }));
  const picture = new Image();
  picture.src = image.getAttribute("src");
  picture.alt = image.alt;
  $("bookPage").replaceChildren(picture, text);
  $("bookPage").scrollTop = 0;
  $("bookCount").textContent = `Page ${page + 1} of ${pages.length}`;
  $("bookBar").style.width = (page + 1) / pages.length * 100 + "%";
  $("bookBack").disabled = page === 0;
  $("bookNext").textContent = page === pages.length - 1 ? "Finish" : "Next page";
  try { localStorage.setItem("croc-page", page); } catch { /* starts at page 1 next time */ }
  heading.focus({ preventScroll: true });          // screen readers read the new page title
  if (voice && page === 0) {
    const tip = document.createElement("p");
    tip.className = "note tip";
    tip.textContent = "Tip: tap any word to hear it.";
    text.append(tip);
  }
  if (page === pages.length - 1) earn("story");
}
function openBook(listen) {
  let saved = 0;
  try { saved = Number(localStorage.getItem("croc-page")) || 0; } catch { /* page 1 */ }
  page = saved < pages.length - 1 ? saved : 0;      // carry on, or start again if it was finished
  $("reader").showModal();
  showPage();
  if (listen) read();
}
function turn(by) {
  if (by > 0 && page === pages.length - 1) { $("reader").close(); return; }
  const wasReading = reading;
  stopReading();
  showPage(by);
  if (wasReading) read();
}
document.querySelectorAll("[data-book]").forEach(b => b.addEventListener("click", () => openBook(b.dataset.book === "listen")));
$("bookBack").addEventListener("click", () => turn(-1));
$("bookNext").addEventListener("click", () => turn(1));
$("bookClose").addEventListener("click", () => $("reader").close());
$("reader").addEventListener("close", () => stopReading());
$("reader").addEventListener("keydown", e => {
  if (e.key === "ArrowRight" && page < pages.length - 1) turn(1);
  if (e.key === "ArrowLeft" && page > 0) turn(-1);
});
let startX = null, startY = 0;
$("bookPage").addEventListener("touchstart", e => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; startY = e.touches[0].clientY; }, { passive: true });
$("bookPage").addEventListener("touchend", e => {
  if (startX === null) return;
  const x = e.changedTouches[0].clientX - startX, y = e.changedTouches[0].clientY - startY;
  if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 2) {
    if (x < 0 && page < pages.length - 1) turn(1);
    if (x > 0 && page > 0) turn(-1);
  }
});

// ----- Read aloud: uses the voice built into the device -----
const voice = window.speechSynthesis;
let reading = false;
let session = 0;                                    // old voices must not carry on after Stop
if (!voice) document.querySelectorAll("[data-book=listen], #bookListen").forEach(b => { b.hidden = true; });

function read() {
  const mine = ++session;
  const parts = [...$("bookPage").querySelectorAll("h2, p:not(.tip)")];
  reading = true;
  $("bookListen").textContent = "Stop reading";
  voice.cancel();
  const next = i => {
    if (mine !== session) return;
    parts.forEach(p => p.classList.toggle("reading", p === parts[i] && p.tagName === "P"));
    if (i === parts.length) {
      if (page < pages.length - 1) setTimeout(() => { if (mine === session) { showPage(1); read(); } }, 700);
      else stopReading();
      return;
    }
    parts[i].scrollIntoView({ block: "nearest" });
    const words = new SpeechSynthesisUtterance(parts[i].textContent);
    words.lang = "en";
    words.rate = Number(prefs.speed) || 1;
    // Some voices say which word they have reached. Others do not, and then only the sentence lights up.
    const spans = [...parts[i].querySelectorAll(".word")];
    const ends = spans.map((s, n) => spans.slice(0, n + 1).reduce((sum, x) => sum + x.textContent.length + 1, 0));
    words.onboundary = e => {
      if (mine !== session || e.name === "sentence") return;
      const now = ends.findIndex(end => e.charIndex < end);
      spans.forEach((s, n) => s.classList.toggle("now", n === now));
    };
    words.onend = () => { spans.forEach(s => s.classList.remove("now")); next(i + 1); };
    words.onerror = () => {
      if (mine !== session) return;
      stopReading();
      toast("This device has no voice for reading aloud.");
    };
    voice.speak(words);
  };
  next(0);
}
function stopReading() {
  session++;
  reading = false;
  voice?.cancel();
  $("bookListen").textContent = "Read to me";
  document.querySelectorAll(".reading, .now").forEach(p => p.classList.remove("reading", "now"));
}
$("bookListen").addEventListener("click", () => reading ? stopReading() : read());
window.addEventListener("pagehide", stopReading);

// Tap one word to hear it
$("bookPage").addEventListener("click", e => {
  if (!voice || !e.target.matches(".word")) return;
  stopReading();
  const word = new SpeechSynthesisUtterance(e.target.textContent.replace(/[^\p{L}\p{N}’'-]/gu, ""));
  word.lang = "en";
  word.rate = 0.8;
  e.target.classList.add("now");
  word.onend = word.onerror = () => e.target.classList.remove("now");
  voice.speak(word);
});

// ----- Quiz: the first answer in each list is the right one, and they are shuffled -----
const QUIZ = [
  ["What was stuck in Croc’s teeth?", "An apple pip", "A strawberry", "A fish bone"],
  ["Who came running to hear the joke?", "Kitten", "Tiger", "Rhino"],
  ["What was falling over the hill?", "Strawberries and dragonflies", "Apples and leaves", "Snow"],
  ["Who rode on Croc’s back in the dream?", "A hero", "Panda", "Elephant"],
  ["Why is Panda not in the beach picture?", "Panda is taking it", "Panda is asleep", "Panda went home"]
];
let question, score, missed;
function startQuiz(focus) {
  question = 0; score = 0;
  ask(focus);
}
function ask(focus) {
  missed = false;
  const [text, ...answers] = QUIZ[question];
  $("quizTitle").textContent = `${question + 1}. ${text}`;
  const mixed = answers.map(a => [Math.random(), a]).sort((a, b) => a[0] - b[0]);
  $("answers").innerHTML = mixed.map(([, a]) => `<button type="button">${a}</button>`).join("");
  $("answers").hidden = false;
  $("quizSay").textContent = "";
  $("quizNext").hidden = true;
  if (focus) $("quizTitle").focus({ preventScroll: true });
}
$("answers").addEventListener("click", e => {
  const button = e.target.closest("button");
  if (!button || button.disabled) return;
  if (button.textContent !== QUIZ[question][1]) {
    missed = true;
    button.disabled = true;
    $("quizSay").textContent = "Not that one. Have another go.";
    $("answers").querySelector("button:not(:disabled)").focus();
    return;
  }
  if (!missed) score++;
  button.classList.add("right");
  $("answers").querySelectorAll("button").forEach(b => { b.disabled = true; });
  $("quizSay").textContent = "Yes, that’s right!";
  $("quizNext").textContent = question === QUIZ.length - 1 ? "See my score" : "Next question";
  $("quizNext").hidden = false;
  $("quizNext").focus();
});
$("quizNext").addEventListener("click", () => {
  question++;
  if (question < QUIZ.length) return ask(true);
  if (question > QUIZ.length) return startQuiz(true);
  $("quizTitle").textContent = `You got ${score} of ${QUIZ.length} on the first go.`;
  $("answers").hidden = true;
  $("quizSay").textContent = score === QUIZ.length ? "Croc could not have done better." : "Read the story again and see if you can beat it.";
  $("quizNext").textContent = "Play again";
  $("quizTitle").focus({ preventScroll: true });
  earn("quiz");
});

// ----- Share -----
$("share").addEventListener("click", async () => {
  const link = location.href.split("#")[0];
  try {
    if (navigator.share) await navigator.share({ title: document.title, url: link });
    else { await navigator.clipboard.writeText(link); toast("Link copied"); }
  } catch (error) {
    if (error.name !== "AbortError") toast("Copy the address from the top of your browser.");
  }
});

// ----- Start -----
show();
newGame();
showStickers();
startQuiz(false);

// Keep a copy on the device, so the story opens without internet after the first visit
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
