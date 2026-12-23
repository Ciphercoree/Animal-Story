// ----- Pictures you can keep: the postcard and the certificate -----
const PLACES = { valley: "a sunny valley", rain: "the strawberry rain", beach: "the beach" };
const cardForm = $("cardForm");
$("cardFriends").innerHTML = Object.entries(FRIENDS).map(([id, f]) => `
  <label><input type="checkbox" name="who" value="${id}"${id === prefs.friend || id === "croc" ? " checked" : ""}><span><img src="story-images/friend-${id}.webp" width="320" height="320" loading="lazy" alt="">${f.name}</span></label>`).join("");

const loaded = {};
function getPicture(name) {
  return loaded[name] ??= new Promise((done, failed) => {
    const picture = new Image();
    picture.onload = () => done(picture);
    picture.onerror = () => { delete loaded[name]; failed(new Error("Picture missing")); };
    picture.src = `story-images/${name}.webp`;
  });
}

// Friends in a row of round portraits
async function drawFriends(pen, ids, middle, y, radius) {
  const pictures = await Promise.all(ids.map(id => getPicture("friend-" + id)));
  const gap = radius * 2 + 24;
  pictures.forEach((picture, i) => {
    const x = middle + (i - (ids.length - 1) / 2) * gap;
    pen.save();
    pen.beginPath(); pen.arc(x, y, radius + 8, 0, Math.PI * 2); pen.fillStyle = "#fff"; pen.fill();
    pen.beginPath(); pen.arc(x, y, radius, 0, Math.PI * 2); pen.clip();
    pen.drawImage(picture, x - radius, y - radius, radius * 2, radius * 2);
    pen.restore();
  });
}

// Split text into lines that fit
function fit(pen, text, width) {
  const lines = [""];
  for (const word of text.split(/\s+/)) {
    const longer = (lines.at(-1) + " " + word).trim();
    if (lines.at(-1) && pen.measureText(longer).width > width) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}
const lettering = size => `800 ${size}px Grandstander, "Trebuchet MS", sans-serif`;

let drawing = 0;
async function drawPostcard() {
  const mine = ++drawing;
  const data = new FormData(cardForm);
  const place = data.get("place"), who = data.getAll("who"), message = data.get("message").trim();
  const from = prefs.name.trim();
  // Draw on a spare canvas, so fast typing never shows a half-finished card
  const spare = Object.assign(document.createElement("canvas"), { width: 1200, height: 800 });
  const pen = spare.getContext("2d");
  try {
    const [scene] = await Promise.all([getPicture(place), document.fonts.load(lettering(56))]);
    pen.fillStyle = "#fff"; pen.fillRect(0, 0, 1200, 800);
    const slice = scene.width * 740 / 1140;          // the picture is square, the card is wide
    pen.drawImage(scene, 0, (scene.height - slice) / 2, scene.width, slice, 30, 30, 1140, 740);
    if (message) {
      pen.font = lettering(56);
      let lines = fit(pen, message, 980);
      if (lines.length > 2 || lines.some(l => pen.measureText(l).width > 980)) {
        pen.font = lettering(38);
        lines = fit(pen, message, 980);
      }
      const step = parseInt(pen.font.match(/(\d+)px/)[1]) * 1.2;
      const width = Math.min(1080, Math.max(...lines.map(l => pen.measureText(l).width)) + 90);
      const height = lines.length * step + (from ? 50 : 0) + 44;
      pen.fillStyle = "#fff";
      pen.beginPath(); pen.roundRect(600 - width / 2, 70, width, height, 34); pen.fill();
      pen.fillStyle = "#10302b"; pen.textAlign = "center"; pen.textBaseline = "middle";
      lines.forEach((l, i) => pen.fillText(l, 600, 70 + 26 + step * (i + .5), 1040));
      if (from) { pen.font = lettering(32); pen.fillText(`From ${from}`, 600, 70 + height - 42, width - 40); }
    }
    await drawFriends(pen, who, 600, 640, who.length > 4 ? 78 : 100);
  } catch {
    return;                                          // a picture did not load: keep the last card
  }
  if (mine !== drawing) return;
  $("card").getContext("2d").drawImage(spare, 0, 0);
  const names = who.map(id => FRIENDS[id].name);
  $("card").setAttribute("aria-label", `Your postcard: ${PLACES[place]}${names.length ? " with " + new Intl.ListFormat("en").format(names) : ""}. ${message ? `It says “${message}”` : "It has no message."}${from && message ? `, from ${from}.` : ""}`);
}
cardForm.addEventListener("input", drawPostcard);
form.addEventListener("input", e => { if (e.target.name === "name") drawPostcard(); });
$("reset").addEventListener("click", drawPostcard);

// Turn a canvas into a picture file
const toFile = (canvas, name) => new Promise((done, failed) => canvas.toBlob(blob =>
  blob ? done(new File([blob], name, { type: "image/png" })) : failed(new Error("No picture")), "image/png"));
function keep(file) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
// Browsers block this when the page was opened as a file instead of a web address
const blocked = () => toast("Saving pictures works on the live website only.");

cardForm.addEventListener("submit", async e => {
  e.preventDefault();
  try {
    await drawPostcard();
    keep(await toFile($("card"), "croc-postcard.png"));
    toast("Postcard saved");
    earn("card");
  } catch { blocked(); }
});

if (navigator.canShare?.({ files: [new File([""], "a.png", { type: "image/png" })] })) $("sendCard").hidden = false;
$("sendCard").addEventListener("click", async () => {
  try {
    await navigator.share({ files: [await toFile($("card"), "croc-postcard.png")] });
    earn("card");
  } catch (error) {
    if (error.name !== "AbortError") toast("Your device could not share it. Try Save postcard.");
  }
});

$("certificate").addEventListener("click", async () => {
  const canvas = Object.assign(document.createElement("canvas"), { width: 1200, height: 850 });
  const pen = canvas.getContext("2d");
  try {
    await document.fonts.load(lettering(56));
    pen.fillStyle = "#bfe3f8"; pen.fillRect(0, 0, 1200, 850);
    pen.fillStyle = "#fff"; pen.beginPath(); pen.roundRect(40, 40, 1120, 770, 50); pen.fill();
    pen.fillStyle = "#10302b"; pen.textAlign = "center"; pen.textBaseline = "middle";
    pen.font = lettering(44); pen.fillText("This is to say that", 600, 150);
    pen.fillStyle = "#b3262e"; pen.font = lettering(92); pen.fillText(prefs.name.trim() || "a very good friend", 600, 260, 1000);
    pen.fillStyle = "#10302b"; pen.font = lettering(44);
    pen.fillText("sat with Croc and collected every sticker.", 600, 370, 1040);
    await drawFriends(pen, Object.keys(FRIENDS), 600, 540, 76);
    pen.fillStyle = "#10302b"; pen.font = lettering(32);
    pen.fillText(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), 600, 720);
    keep(await toFile(canvas, "croc-certificate.png"));
    toast("Certificate saved");
  } catch { blocked(); }
});

drawPostcard();
