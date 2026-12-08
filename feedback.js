const cookieName = "cpit405_lab6_feedback";
const cookiePath = location.pathname.replace(/[^/]*$/, "");
const cookieOptions = "; Path=" + cookiePath + "; SameSite=Lax";
const emptyState = () => ({ vote: null, comments: [] });
const field = document.querySelector("#comment");
const statusLine = document.querySelector("#status");

function readState() {
  const entry = document.cookie.split("; ").find(item => item.startsWith(cookieName + "="));
  if (entry) {
    try {
      const state = JSON.parse(decodeURIComponent(entry.slice(cookieName.length + 1)));
      if ([null, "like", "dislike"].includes(state.vote) && Array.isArray(state.comments)
          && state.comments.length <= 1 && state.comments.every(text => typeof text === "string")) return state;
    } catch {
      // Ignore a malformed cookie and allow a fresh response.
    }
  }
  return emptyState();
}

function render() {
  const { vote, comments } = readState();
  for (const choice of ["like", "dislike"]) {
    const button = document.getElementById(choice);
    button.querySelector("span").textContent = vote === choice ? "1" : "0";
    button.setAttribute("aria-pressed", String(vote === choice));
    button.disabled = vote !== null;
  }
  const list = document.querySelector("ul");
  list.replaceChildren();
  for (const text of comments) {
    const item = document.createElement("li");
    item.textContent = text;
    list.append(item);
  }
  document.querySelector("#empty").hidden = comments.length > 0;
  field.disabled = document.querySelector("#send").disabled = comments.length > 0;
}

function save(state, message) {
  const json = JSON.stringify(state);
  document.cookie = cookieName + "=" + encodeURIComponent(json) + "; Max-Age=2592000" + cookieOptions;
  const saved = JSON.stringify(readState()) === json;
  statusLine.textContent = saved ? message : "Enable cookies in this browser to save your feedback.";
  render();
  return saved;
}

for (const choice of ["like", "dislike"]) {
  document.getElementById(choice).addEventListener("click", () => {
    const state = readState();
    if (state.vote !== null) return render();
    state.vote = choice;
    save(state, "Vote saved.");
  });
}

document.querySelector("form").addEventListener("submit", event => {
  event.preventDefault();
  const state = readState();
  if (state.comments.length) return render();
  const text = field.value.trim();
  if (!text) {
    field.setCustomValidity("Enter a comment before submitting.");
    field.reportValidity();
    return;
  }
  state.comments.push(text);
  if (save(state, "Comment saved.")) field.value = "";
});
field.addEventListener("input", () => field.setCustomValidity(""));

document.querySelector("#reset").addEventListener("click", () => {
  document.cookie = cookieName + "=; Max-Age=0" + cookieOptions;
  field.value = "";
  field.setCustomValidity("");
  render();
  statusLine.textContent = "Feedback cleared. You can vote and comment again.";
});
window.addEventListener("pageshow", render);
window.addEventListener("focus", render);
render();
