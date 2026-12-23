// ----- Find the pairs -----
// Two cards that do not match stay open until the next pick, so there is no rush to remember them.
let deck, open, turns, best = 0;
try { best = Number(localStorage.getItem("croc-best")) || 0; } catch { /* no best score yet */ }

function dealCards() {
  deck = [...Object.keys(FRIENDS), ...Object.keys(FRIENDS)].map(friend => ({ friend, state: "down" }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  open = [];
  turns = 0;
  $("cards").innerHTML = deck.map((_, i) => `<button class="flip" type="button" data-i="${i}"></button>`).join("");
  deck.forEach((_, i) => drawCard(i));
  $("pairsSay").textContent = best ? `Your best so far is ${best} turns.` : "Pick any card to start.";
}

function drawCard(i) {
  const { friend, state } = deck[i];
  const button = $("cards").children[i];
  const name = FRIENDS[friend].name;
  button.className = "flip " + state;
  button.setAttribute("aria-label", `Card ${i + 1}, ${state === "down" ? "face down" : name + (state === "matched" ? ", matched" : "")}`);
  button.innerHTML = state === "down" ? '<span aria-hidden="true">?</span>' : `<img src="story-images/friend-${friend}.webp" width="320" height="320" alt="">`;
}

$("cards").addEventListener("click", e => {
  const button = e.target.closest(".flip");
  if (!button) return;
  const i = Number(button.dataset.i);
  if (deck[i].state !== "down") return;

  if (open.length === 2) {                         // turn the last two back over
    open.forEach(n => { deck[n].state = "down"; drawCard(n); });
    open = [];
  }
  deck[i].state = "up";
  open.push(i);
  drawCard(i);
  const name = FRIENDS[deck[i].friend].name;
  if (open.length === 1) { $("pairsSay").textContent = `${name}. Where is the other one?`; return; }

  turns++;
  const [a, b] = open;
  if (deck[a].friend !== deck[b].friend) { $("pairsSay").textContent = `${FRIENDS[deck[a].friend].name} and ${name}. Not a pair.`; return; }
  open.forEach(n => { deck[n].state = "matched"; drawCard(n); });
  open = [];
  if (deck.some(c => c.state !== "matched")) { $("pairsSay").textContent = `Two ${name}s. That’s a pair!`; return; }

  const record = !best || turns < best;
  if (record) {
    best = turns;
    try { localStorage.setItem("croc-best", best); } catch { /* kept for this visit */ }
  }
  $("pairsSay").textContent = `Everybody found a friend in ${turns} turns. ${record ? "That’s your best yet!" : `Your best is ${best}.`}`;
  earn("pairs");
});
$("shuffle").addEventListener("click", dealCards);
dealCards();
