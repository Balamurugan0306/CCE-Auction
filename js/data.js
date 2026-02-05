/* ===========================
   RESULT VISIBILITY FLAG
=========================== */

// false = points hidden
// true  = points revealed after Generate Result
let resultsRevealed =
  JSON.parse(localStorage.getItem("resultsRevealed")) || false;

/* ===========================
   TEAMS (10 IPL)
=========================== */

const TEAM_NAMES = [
  "CSK","MI","RCB","KKR","RR",
  "DC","SRH","LSG","GT","PBKS"
];

let storedTeams = JSON.parse(localStorage.getItem("teams"));

const teams =
  storedTeams &&
  Array.isArray(storedTeams) &&
  storedTeams.length === 10
    ? storedTeams
    : TEAM_NAMES.map(name => ({
        name,
        purse: 100,
        players: [],
        points: 0,
        bonusPoints: 0,
        totalPoints: 0
      }));

/* ===========================
   RAW PLAYER ROWS (FROM PDF)
   (UNCHANGED – KEEP YOUR DATA)
=========================== */

const RAW_PLAYERS = [
  // ===== MARQUEE =====
  ["MARQUEE","Jasprit Bumrah","Bowler","India",2,10],
  ["MARQUEE","Virat Kohli","Batsman","India",2,10],
  ["MARQUEE","Rohit Sharma","Batsman","India",2,10],
  ["MARQUEE","Shreyas Iyer","Batsman","India",2,10],
  ["MARQUEE","KL Rahul","Batsman","India",2,9.5],
  ["MARQUEE","Rishabh Pant","WK","India",2,9],
  ["MARQUEE","MS Dhoni","WK","India",2,8.5],
  ["MARQUEE","Travis Head","Batsman","Overseas",2,10],
  ["MARQUEE","Sunil Narine","Allrounder","Overseas",2,10],
  ["MARQUEE","Ravindra Jadeja","Allrounder","India",2,9],
  ["MARQUEE","Abhishek Sharma","Batsman","India",2,10],
  ["MARQUEE","Rashid Khan","Bowler","Overseas",2,9],
  ["MARQUEE","Arshdeep Singh","Bowler","India",2,9.5],
  ["MARQUEE","Yashasvi Jaiswal","Batsman","India",2,9.5],
  ["MARQUEE","Shubman Gill","Batsman","India",2,9],
  ["MARQUEE","Quinton de Kock","WK","Overseas",1,8.5],

  // ===== BAT 1 =====
  ["BAT1","Suryakumar Yadav","Batsman","India",2,9.5],
  ["BAT1","Sai Sudharsan","Batsman","India",1.5,9.5],
  ["BAT1","Rajat Patidar","Batsman","India",2,9],
  ["BAT1","Ruturaj Gaikwad","Batsman","India",2,9],
  ["BAT1","Aiden Markram","Batsman","Overseas",2,8.5],
  ["BAT1","David Miller","Batsman","Overseas",1,8],
  ["BAT1","Dewald Brevis","Batsman","Overseas",2,9],
  ["BAT1","Cameron Green","Allrounder","Overseas",2,8.5],
  ["BAT1","Jake Fraser-McGurk","Batsman","Overseas",2,8],
  ["BAT1","Ajinkya Rahane","Batsman","India",1,8.5],
  ["BAT1","Faf du Plessis","Batsman","Overseas",1.5,9],

  // ===== AR 1 =====
  ["AR1","Hardik Pandya","Allrounder","India",2,10],
  ["AR1","Shivam Dube","Allrounder","India",2,9],
  ["AR1","Marcus Stoinis","Allrounder","Overseas",1.5,9],
  ["AR1","Pat Cummins","Allrounder","Overseas",2,9.5],
  ["AR1","Glenn Maxwell","Allrounder","Overseas",1.5,7.5],
  ["AR1","Liam Livingstone","Allrounder","Overseas",1.5,7.5],
  ["AR1","Nitish Kumar Reddy","Allrounder","India",1,8],
  ["AR1","Washington Sundar","Allrounder","India",2,8],

  // ⬇⬇⬇
  // ===== WK 1 =====
["WK1","Nicholas Pooran","WK","Overseas",2,9.5],
["WK1","Sanju Samson","WK","India",2,9],
["WK1","Heinrich Klaasen","WK","Overseas",2,9.5],
["WK1","Ishan Kishan","WK","India",2,9],
["WK1","Phil Salt","WK","Overseas",1.5,9],
["WK1","Jos Buttler","WK","Overseas",2,10],
["WK1","Josh Inglis","WK","Overseas",2,8.5],
["WK1","Devon Conway","WK","Overseas",1,8.5],

// ===== FB 1 =====
["FB1","Mitchell Starc","Bowler","Overseas",2,9.5],
["FB1","Mohammed Siraj","Bowler","India",2,9],
["FB1","Bhuvneshwar Kumar","Bowler","India",2,10],
["FB1","Mohammed Shami","Bowler","India",2,9],
["FB1","Prasidh Krishna","Bowler","India",2,9],
["FB1","Kagiso Rabada","Bowler","Overseas",1.5,9],
["FB1","Matheesha Pathirana","Bowler","Overseas",1.5,8.5],
["FB1","Jofra Archer","Bowler","Overseas",2,9],
["FB1","Trent Boult","Bowler","Overseas",2,9.5],
["FB1","Josh Hazlewood","Bowler","Overseas",2,9],

// ===== SB 1 =====
["SB1","Ravi Bishnoi","Bowler","India",2,8.5],
["SB1","Varun Chakaravarthy","Bowler","India",2,10],
["SB1","Yuzvendra Chahal","Bowler","India",2,10],
["SB1","Adam Zampa","Bowler","Overseas",2,9],
["SB1","Noor Ahmad","Bowler","Overseas",1,9],
["SB1","Wanindu Hasaranga","Allrounder","Overseas",1.5,8],

// ===== BAT 2 =====
["BAT2","Tilak Varma","Batsman","India",1.5,9],
["BAT2","Rinku Singh","Batsman","India",1.5,9],
["BAT2","Shimron Hetmyer","Batsman","Overseas",1,8.5],
["BAT2","Tim David","Batsman","Overseas",2,9],
["BAT2","Finn Allen","Batsman","Overseas",1,8.5],
["BAT2","Harry Brook","Batsman","Overseas",2,8],
["BAT2","Prithvi Shaw","Batsman","India",1,7.5],

// ===== AR 2 =====
["AR2","Sam Curran","Allrounder","Overseas",1,8.5],
["AR2","Venkatesh Iyer","Allrounder","India",1.5,8],
["AR2","Jacob Bethell","Allrounder","Overseas",1.5,8.5],
["AR2","Mitchell Marsh","Allrounder","Overseas",2,9],
["AR2","Mitchell Santner","Allrounder","Overseas",2,9],
["AR2","Axar Patel","Allrounder","India",2,10],
["AR2","Riyan Parag","Allrounder","India",1.5,9],
["AR2","Marco Jansen","Allrounder","Overseas",2,9],
["AR2","Harshit Rana","Allrounder","India",2,8.5],
["AR2","Krunal Pandya","Allrounder","India",1.5,9],
["AR2","Romario Shepherd","Allrounder","Overseas",1.5,8.5],

// ===== WK 2 =====
["WK2","Tristan Stubbs","WK","Overseas",1,8.5],
["WK2","Dhruv Jurel","WK","India",1.5,8.5],
["WK2","Ryan Rickelton","WK","Overseas",1,8.5],
["WK2","Jitesh Sharma","WK","India",2,9],
["WK2","Abhishek Porel","WK","India",0.5,8],
["WK2","Rahmanullah Gurbaz","WK","Overseas",1,7.5],
["WK2","Tim Seifert","WK","Overseas",2,8],
["WK2","Jonny Bairstow","WK","Overseas",2,8.5],
["WK2","Prabhsimran Singh","WK","India",0.5,9],

// ===== FB 2 =====
["FB2","Jacob Duffy","Bowler","Overseas",1,8.5],
["FB2","Khaleel Ahmed","Bowler","India",0.5,8.5],
["FB2","Akash Deep","Bowler","India",0.5,8],
["FB2","Lungi Ngidi","Bowler","Overseas",0.5,7],
["FB2","Harshal Patel","Bowler","India",1,8.5],
["FB2","Deepak Chahar","Bowler","India",1,7.5],
["FB2","Avesh Khan","Bowler","India",1,8.5],
["FB2","T Natarajan","Bowler","India",1,7.5],
["FB2","Mayank Yadav","Bowler","India",0.5,7],
["FB2","Shardul Thakur","Bowler","India",0.5,8],
["FB2","Nathan Ellis","Bowler","Overseas",1,9],

// ===== SB 2 =====
["SB2","Maheesh Theekshana","Bowler","Overseas",2,7.5],
["SB2","Mujeeb Ur Rahman","Bowler","Overseas",2,7.5],
["SB2","Kuldeep Yadav","Bowler","India",2,9],
["SB2","Sai Kishore","Bowler","India",1,8.5],
["SB2","Rahul Chahar","Bowler","India",1,8],
["SB2","Adil Rashid","Bowler","Overseas",1,7],

// ===== BAT 3 =====
["BAT3","Ayush Mhatre","Batsman","India",1,8.5],
["BAT3","Priyansh Arya","Batsman","India",1,9],
["BAT3","Nehal Wadhera","Batsman","India",0.5,8.5],
["BAT3","Vaibhav Suryavanshi","Batsman","India",1,9],
["BAT3","Shashank Singh","Batsman","India",1,9],
["BAT3","Devdutt Padikkal","Batsman","India",1,8],
["BAT3","Ayush Badoni","Batsman","India",0.5,7.5],
["BAT3","Shahrukh Khan","Batsman","India",0.5,8],
["BAT3","Nitish Rana","Batsman","India",1,8],

// ===== AR 3 =====
["AR3","Vijay Shankar","Allrounder","India",0.3,6],
["AR3","Rahul Tewatia","Allrounder","India",0.5,8.5],
["AR3","Moeen Ali","Allrounder","Overseas",1,7.5],
["AR3","Daryl Mitchell","Allrounder","Overseas",1,8],
["AR3","Will Jacks","Allrounder","Overseas",2,8.5],

// ===== ACC ROUND =====
["ACC","David Warner","Batsman","Overseas",1,8],
["ACC","Kane Williamson","Batsman","Overseas",1,8],
["ACC","Sikandar Raza","Allrounder","Overseas",1,8],
["ACC","Steve Smith","Batsman","Overseas",1,8],
["ACC","Andre Russell","Allrounder","Overseas",1.5,8],
["ACC","Jason Holder","Allrounder","Overseas",0.5,7.5]

];

/* ===========================
   NORMALIZE PLAYERS
=========================== */

let storedPlayers = JSON.parse(localStorage.getItem("players"));

const players =
  storedPlayers &&
  Array.isArray(storedPlayers) &&
  storedPlayers.length === RAW_PLAYERS.length
    ? storedPlayers
    : RAW_PLAYERS.map(p => ({
        set: p[0],
        name: p[1],
        role: p[2],
        country: p[3],
        basePrice: p[4],
        points: p[5],
        status: "upcoming",
        currentBid: p[4],
        soldPrice: null,
        soldToTeam: null,
        uncapped: p[3] === "India" && p[4] <= 0.5
      }));

localStorage.setItem("teams", JSON.stringify(teams));
localStorage.setItem("players", JSON.stringify(players));
