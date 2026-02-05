function calculateBonus(team){
  let bonus = 0;

  const uncapped = team.players.filter(p => p.uncapped).length;
  if (uncapped >= 2) bonus += 2;

  const roles = { Batsman:0, Bowler:0, Allrounder:0, WK:0 };
  team.players.forEach(p => roles[p.role]++);

  if (
    roles.Batsman >= 4 &&
    roles.Bowler >= 4 &&
    roles.Allrounder >= 4 &&
    roles.WK >= 3
  ) bonus += 4;

  team.bonusPoints = bonus;
  team.totalPoints = team.points + bonus;
}

/* ===========================
   TEAM RANKING LOGIC
=========================== */

function getRankedTeams(){
  if (!resultsRevealed) return teams;

  return [...teams].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints)
      return b.totalPoints - a.totalPoints;

    if (b.purse !== a.purse)
      return b.purse - a.purse;

    return a.name.localeCompare(b.name);
  });
}

/* ===========================
   TEAMS DASHBOARD
=========================== */

function renderTeamsPage(){
  const div = document.getElementById("teamsPage");
  div.innerHTML = "";

  const rankedTeams = getRankedTeams();

  rankedTeams.forEach((t, index) => {
    div.innerHTML += `
      <div class="team team-${t.name}"
     onclick="openTeamPage('${t.name}')"
     style="cursor:pointer">
        ${
          resultsRevealed
            ? `<h3>🏆 Rank ${index + 1} — ${t.name}</h3>`
            : `<h3>${t.name}</h3>`
        }

        Purse: ₹${t.purse} Cr<br>

        ${
          resultsRevealed
            ? `
              Points: ${t.points}<br>
              Bonus: ${t.bonusPoints || 0}<br>
              <b>Total Points: ${t.totalPoints}</b>
            `
            : `<i>Points hidden</i>`
        }
      </div>
    `;
  });
}

/* ===========================
   HOME PAGE OVERVIEW
=========================== */

function renderTeamsOverview(){
  const div = document.getElementById("teamsOverview");
  if (!div) return;

  div.innerHTML = "";

  teams.forEach(t => {
    div.innerHTML += `
      <div class="team team-${t.name}"
           onclick="openTeamPage('${t.name}')"
           style="cursor:pointer">
        <b>${t.name}</b><br>
        Purse: ₹${t.purse} Cr<br>
        Players: ${t.players.length}
      </div>`;
  });
}

function openTeamPage(teamName) {
  window.location.href = `team.html?team=${teamName}`;
}
