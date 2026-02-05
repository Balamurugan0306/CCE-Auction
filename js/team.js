const params = new URLSearchParams(window.location.search);
const teamName = params.get("team");

const team = teams.find(t => t.name === teamName);

if (!team) {
  alert("Invalid team");
  location.href = "index.html";
}

// Header
const title = document.getElementById("teamName");
title.innerText = team.name;
title.classList.add("team-title", team.name);


// Counts
const overseas = team.players.filter(p => p.country === "Overseas").length;

const roles = {
  Batsman: 0,
  Bowler: 0,
  Allrounder: 0,
  WK: 0
};

team.players.forEach(p => roles[p.role]++);

// Summary
document.getElementById("teamSummary").innerHTML = `
  <div class="summary-card">Remaining Purse<br><b>₹${team.purse} Cr</b></div>
  <div class="summary-card">Total Players<br><b>${team.players.length}</b></div>
  <div class="summary-card">Overseas<br><b>${overseas}</b></div>
  <div class="summary-card">Batsmen<br><b>${roles.Batsman}</b></div>
  <div class="summary-card">Bowlers<br><b>${roles.Bowler}</b></div>
  <div class="summary-card">All-rounders<br><b>${roles.Allrounder}</b></div>
  <div class="summary-card">WKs<br><b>${roles.WK}</b></div>
`;

// Players list
const list = document.getElementById("teamPlayers");

if (team.players.length === 0) {
  list.innerHTML = `<div class="card">No players bought</div>`;
} else {
  team.players.forEach(p => {
    list.innerHTML += `
      <div class="card">
        <b>${p.name}</b><br>
        ${p.role} • ${p.country}<br>
        <span class="price">₹${p.soldPrice} Cr</span>
      </div>
    `;
  });
}
