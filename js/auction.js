/* ===========================
   SET CONFIGURATION
=========================== */

const SET_SEQUENCE = [
  "MARQUEE",
  "BAT1","AR1","WK1","FB1","SB1",
  "BAT2","AR2","WK2","FB2","SB2",
  "BAT3","AR3","WK3","FB3","SB3",
  "ACC"
];
function isAuctionLocked() {
  return resultsRevealed === true;
}

const MAX_SQUAD_SIZE = 15;
const MAX_OVERSEAS = 6;


updateTeamButtonStates();

/* ===========================
   SHUFFLE HELPER
=========================== */

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ===========================
   GET NEXT PLAYER (CORE LOGIC)
=========================== */

function getNextPlayer() {
  for (const set of SET_SEQUENCE) {
    const remaining = players.filter(
      p => p.set === set && p.status === "upcoming"
    );

    if (remaining.length === 0) continue;

    // Load or create shuffled order for this set
    let shuffled = JSON.parse(
      localStorage.getItem(`shuffled_${set}`)
    );

    if (!shuffled || shuffled.length === 0) {
      shuffled = shuffleArray(remaining.map(p => p.name));
      localStorage.setItem(
        `shuffled_${set}`,
        JSON.stringify(shuffled)
      );
    }

    // Pick first valid upcoming player
    for (const name of shuffled) {
      const player = players.find(
        p => p.name === name && p.status === "upcoming"
      );
      if (player) return player;
    }
  }

  return null; // auction finished
}

/* ===========================
   CURRENT PLAYER SETUP
=========================== */

let player = getNextPlayer();

if (!player) {
  alert("Auction Completed!");
  location.href = "index.html";
}

let currentBid = player.basePrice;
let lastTeam = null;
let hasFirstBid = false;

/* ===========================
   TIMER SETUP (15s)
=========================== */

let timeLeft = 15;
let timer;

/* ===========================
   SOUNDS
=========================== */

const sounds = {
  bid: { play() {} },
  sold: { play() {} },
  unsold: { play() {} }
};

/* ===========================
   INITIAL UI LOAD
=========================== */

document.getElementById("playerName").innerText = player.name;
document.getElementById("playerInfo").innerText =
  `${player.role} | ${player.country} | Base ₹${player.basePrice} Cr`;

updateUI();
startTimer();
generateTeamButtons();

/* ===========================
   AUTO INCREMENT LOGIC
=========================== */

function getAutoIncrement(price) {
  if (price < 2) return 0.10;
  if (price < 10) return 0.20;
  return 0.50;
}

/* ===========================
   TEAM BUTTONS + HIKE DROPDOWN
=========================== */

function generateTeamButtons() {
  const teamButtonsDiv = document.getElementById("teamButtons");
  const hikeTeamSelect = document.getElementById("hikeTeam");

  teamButtonsDiv.innerHTML = "";
  hikeTeamSelect.innerHTML = `<option value="">Select Team</option>`;

  teams.forEach(team => {
    const btn = document.createElement("button");
    btn.className = `team-btn team-${team.name}`;

    const img = document.createElement("img");
    img.src = `assests/logos/${team.name}.png`;
    img.alt = team.name;

    img.onerror = () => {
      console.error(`Logo missing: ${img.src}`);
      img.style.display = "none";
    };

    const span = document.createElement("span");
    span.innerText = team.name;

    btn.appendChild(img);
    btn.appendChild(span);

    // ✅ click handler
    btn.onclick = () => teamBid(team.name);

    teamButtonsDiv.appendChild(btn);

    // hike dropdown
    hikeTeamSelect.innerHTML +=
      `<option value="${team.name}">${team.name}</option>`;
  });

  // ✅ IMPORTANT: call AFTER buttons exist
  updateTeamButtonStates();
}






/* ===========================
   TEAM BID
=========================== */

function teamBid(teamName) {
  // 🔒 Auction lock
  if (isAuctionLocked()) {
    alert("Auction is locked. Results already revealed.");
    return;
  }

  // ✅ Get team FIRST
  const team = teams.find(t => t.name === teamName);
  if (!team) return;

  // 📏 Squad size cap
  if (team.players.length >= MAX_SQUAD_SIZE) {
    alert(`${team.name} squad is full (Max ${MAX_SQUAD_SIZE})`);
    return;
  }

  // 🌍 COUNT overseas players (THIS WAS MISSING)
  const overseasCount =
    team.players.filter(p => p.country === "Overseas").length;

  // 🌍 Overseas cap check
  if (player.country === "Overseas" && overseasCount >= MAX_OVERSEAS) {
    alert(`${team.name} has reached overseas limit (Max ${MAX_OVERSEAS})`);
    return;
  }

  // 💰 Calculate next bid
  let nextBid;

  if (!hasFirstBid) {
    nextBid = currentBid;
    hasFirstBid = true;
  } else {
    nextBid = +(currentBid + getAutoIncrement(currentBid)).toFixed(2);
  }

  // 💸 Purse check
  if (team.purse < nextBid) {
    alert(`${team.name} has insufficient purse`);
    return;
  }

  // ✅ Apply bid
  currentBid = nextBid;
  lastTeam = team;

  // 🎯 Active bid highlight
  document.querySelectorAll(".team-btn")
    .forEach(b => b.classList.remove("active-bid"));

  document
    .querySelector(`.team-${team.name}`)
    ?.classList.add("active-bid");

  // 🔊 Sound + history
  sounds.bid.play();
  logHistory(
    `${team.name} bid ₹${currentBid.toFixed(2)} Cr ` +
    `(Overseas ${overseasCount + (player.country === "Overseas" ? 1 : 0)}/${MAX_OVERSEAS})`
  );
updateTeamButtonStates();

  // ⏱ Reset timer + UI
  startTimer();
  updateUI();
  validateHikeAmount();

}
function updateTeamButtonStates() {
  document.querySelectorAll(".team-btn").forEach(btn => {
    const teamName = btn.querySelector("span")?.innerText;
    const team = teams.find(t => t.name === teamName);
    if (!team) return;


    // Default: enabled
    btn.disabled = false;

    // 🚫 Squad full
    if (team.players.length >= MAX_SQUAD_SIZE) {
      btn.disabled = true;
      return;
    }

    // 🌍 Overseas cap logic
    const overseasCount =
      team.players.filter(p => p.country === "Overseas").length;

    if (
      player.country === "Overseas" &&
      overseasCount >= MAX_OVERSEAS
    ) {
      btn.disabled = true;
    }

    // 🔒 Auction locked
    if (isAuctionLocked()) {
      btn.disabled = true;
    }
  });
  validateHikeAmount();

}



/* ===========================
   HIKE BID
=========================== */

function hikeBid() {

  if (isAuctionLocked()) {
    alert("Auction is locked.");
    return;
  }
  const teamName = document.getElementById("hikeTeam").value;
  const amount = parseFloat(document.getElementById("hikeAmount").value);

  if (!teamName || isNaN(amount) || amount <= currentBid) {
    alert("Invalid hike");
    return;
  }

  const team = teams.find(t => t.name === teamName);
  if (team.purse < amount) {
    alert("Insufficient purse");
    return;
  }

  currentBid = amount;
  lastTeam = team;
  hasFirstBid = true;
  logHistory(`${team.name} hiked to ₹${currentBid.toFixed(2)} Cr`);


  sounds.bid.play();
  startTimer();
  updateUI();
  updateTeamButtonStates();
  validateHikeAmount();


}

/* ===========================
   SELL PLAYER
=========================== */

function sellPlayer() {

  if (isAuctionLocked()) {
    alert("Auction locked. Cannot sell.");
    return;
  }
  if (!lastTeam) {
    alert("No bids placed");
    return;
  }

  player.status = "sold";
  player.soldPrice = currentBid;
  player.soldToTeam = lastTeam.name;

  lastTeam.purse -= currentBid;
  lastTeam.players.push({
    name: player.name,
    role: player.role,
    country: player.country,
    soldPrice: currentBid,
    points: player.points,
    set: player.set,
    uncapped: player.uncapped
  });

  lastTeam.points += player.points;
  calculateBonus(lastTeam);
  logHistory(
  `SOLD — ${player.name} → ${lastTeam.name} (₹${currentBid.toFixed(2)} Cr)`
);


  sounds.sold.play();
  save();

  setTimeout(() => location.reload(), 900);
  updateTeamButtonStates();
  validateHikeAmount();


}

/* ===========================
   UNSOLD
=========================== */

function markUnsold() {
  if (isAuctionLocked()) {
    alert("Auction locked. Cannot sell.");
    return;
  }
  player.status = "unsold";
  logHistory(`UNSOLD — ${player.name}`);

  sounds.unsold.play();
  save();
  setTimeout(() => location.reload(), 700);
  updateTeamButtonStates();
  validateHikeAmount();


}

/* ===========================
   TIMER
=========================== */

function startTimer() {
  clearInterval(timer);
  timeLeft = 15;
  document.getElementById("timer").innerText = timeLeft;

  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").innerText = timeLeft;

    if (timeLeft <= 0) {
      clearInterval(timer);
      lastTeam ? sellPlayer() : markUnsold();
    }
  }, 1000);
}

/* ===========================
   UI UPDATE
=========================== */

function updateUI() {
  document.getElementById("currentBid").innerText =
    currentBid.toFixed(2);

  document.getElementById("incrementValue").innerText =
    getAutoIncrement(currentBid).toFixed(2);

  if (isAuctionLocked()) {
  document.querySelectorAll("button").forEach(btn => {
    btn.disabled = true;
  });

  document.getElementById("timer").innerText = "LOCKED";
}
validateHikeAmount();


}

/* ===========================
   SAVE
=========================== */

function save() {
  localStorage.setItem("teams", JSON.stringify(teams));
  localStorage.setItem("players", JSON.stringify(players));
}
function logHistory(text) {
  const div = document.getElementById("history");
  const p = document.createElement("p");
  p.innerText = text;
  div.prepend(p); // newest on top
}


function validateHikeAmount() {
  const teamSelect = document.getElementById("hikeTeam");
  const amountInput = document.getElementById("hikeAmount");
  const hikeBtn = document.querySelector(".hike-btn");

  const teamName = teamSelect.value;

  // Default: disabled
  hikeBtn.disabled = true;
  amountInput.style.borderColor = "#334155";
  amountInput.title = "";

  // No team selected
  if (!teamName) return;

  const team = teams.find(t => t.name === teamName);
  if (!team) return;

  const amount = parseFloat(amountInput.value);

  // Invalid amount
  if (isNaN(amount)) return;

  // 🚫 Must be greater than current bid
  if (amount <= currentBid) {
    amountInput.title = `Must be > ₹${currentBid.toFixed(2)} Cr`;
    amountInput.style.borderColor = "#ef4444";
    return;
  }

  // 🚫 Exceeds purse
  if (amount > team.purse) {
    amountInput.title = `Max allowed: ₹${team.purse.toFixed(2)} Cr`;
    amountInput.style.borderColor = "#ef4444";
    return;
  }

  // 🌍 Overseas rule check
  const overseasCount =
    team.players.filter(p => p.country === "Overseas").length;

  if (
    player.country === "Overseas" &&
    overseasCount >= MAX_OVERSEAS
  ) {
    amountInput.title =
      `Overseas limit reached (${MAX_OVERSEAS})`;
    amountInput.style.borderColor = "#ef4444";
    return;
  }

  // 🔒 Auction locked
  if (isAuctionLocked()) return;

  // ✅ All checks passed
  hikeBtn.disabled = false;
  amountInput.style.borderColor = "#22c55e";
}

