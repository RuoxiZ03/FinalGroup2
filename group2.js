/***********************
 * Scripted Option Chat
 * - Bot message -> user clicks option -> bot responds -> next turn
 * - No free-typing, no recording required
 ************************/

// ====== EDIT THESE FOR EACH TREATMENT ======
const CONDITION_LABEL =
  "You are currently talking to one of the experimenters to talk about your responses in the previous survey. You can stop at any time.";


// Conversation as turns (state machine)
// Each turn has:
// - bot: what partner says
// - options: buttons participant can click
//   Each option -> botReply (your empathy-manipulated response) -> nextTurn
const TURNS = [

  // ====== Greeting ======
  {
    id: "greeting",
    bot: "hey what’s up",
    options: [
      { text: "Good.", botReply: "bet", next: "askConsent" },
      { text: "Not too bad.", botReply: "bet", next: "askConsent" },
      { text: "Bad.", botReply: "bet", next: "askConsent" },
      { text: "Could be better.", botReply: "bet", next: "askConsent" },
      { text: "I’m good, you?", botReply: "bet", next: "askConsent" },
    ],
  },

  // ====== Consent ======
  {
    id: "askConsent",
    bot: "before we move on with the experiment i was hoping to have a brief fictional argument, is that chill?",
    options: [
      { text: "Of course!", next: "context" },
      { text: "Yes.", next: "context" },
      { text: "Absolutely not.", next: "yesorno" },
      { text: "No.", next: "yesorno" },
    ],
  },

  {
  id: "yesorno",
  bot: "sorry to bother you with it. are you sure you want to be taken straight to the post-survey?",
  options: [
    { 
      text: "Yes.", 
      botReply: "no worries at all. please click the Next button at the bottom right of the screen to continue to the post-survey.", 
      next: "end"
    },
    { text: "No.", next: "context" }
  ],
},

  // ====== Context ======
  {
  id: "context",
  bot: [
    "lol awesome. here’s some context then:",
    "so, over the past month, you’ve been less responsive and haven’t made much effort to initiate plans with one of your closest friends. they’ve noticed the shift and asked to talk because they feel hurt and are questioning whether the friendship still matters to you."
  ],
  options: [
    { text: "Okay.", next: "startConflict" },
    { text: "I’m not comfortable with this scenario.", next: "end" }
  ],
},

{
  id: "startConflict",
  bot: "i think we need to talk. you’ve been distant, and it honestly feels like you don’t care anymore. what’s going on?",
  options: [
    { text: "I’ve been overwhelmed and withdrawing.", botReply: "yeah i mean i’ve also been overwhelmed.", next: "q1" },

    { text: "I didn’t realize you felt that way.", botReply: "it’s whatever, just wished u cared more yk", next: "q1" },

    { text: "I’ve needed space but didn’t say it clearly.", botReply: "yeah i kinda thought so", next: "q1" },

    { text: "I’m sorry, I haven’t been showing up.", botReply: "yeah i can tell lol that’s why im texting u abt it", next: "q1" },

    { text: "I don’t think things are that different.", botReply: "yeah but like they are tho, and im lowkey upset", next: "q1" }
  ],
},

  // ====== Core conflict Q1 ======
  {
    id: "q1",
    bot: ["i just feel like im the only one putting any effort into this relatiohbnship yk.",
      "relationship*",
    ],
    options: [
      { text: "You are important to me, I’ve just been struggling.", botReply: "gotcha", next: "q2" },
      { text: "I didn’t know it felt that serious.", botReply: "bruh okay", next: "q2" },
      { text: "I feel a little pressured hearing this.", botReply: "bruh so u dont care.", next: "q2" },
      { text: "I’ve been avoiding things.", botReply: "ik, thats why im asking u.", next: "q2" },
      { text: "I just don’t know how to fix it.", botReply: "ok i mean i dont either lol", next: "q2" },
    ],
  },

  // ====== Core conflict Q2 ======
  {
    id: "q2",
    bot: "so what do you think we should do about this?",
    options: [
      { text: "We can set a regular time to check in.", botReply: "ok ig that makes sense", next: "q3" },
      { text: "I can try to be more honest when I’m overwhelmed.", botReply: "ig you could be.", next: "q3" },
      { text: "We can plan something intentional this week.", botReply: "yea sure", next: "q3" },
      { text: "I can clarify expectations about space.", botReply: "okay bet", next: "q3" },
      { text: "I need more time before committing to anything.", botReply: "yeah just dont take too long", next: "q3" },
    ],
  },

  // ====== Core conflict Q3 ======
  {
    id: "q3",
    bot: "ik we probably cant fix this immediately, but i hope we can at least try",
    options: [
      { text: "I’m willing to put in the effort to strengthen this friendship.", botReply: "i hope so, i am too", next: "q4" },
      { text: "I feel relieved that we have a plan.", botReply: "yeah same", next: "q4" },
      { text: "I’m still unsure, but I want to try.", botReply: "i hope u can figure it out.", next: "q4" },
      { text: "I feel pressured, but I’ll try.", botReply: "i mean imagine how i feel", next: "q4" },
      { text: "I don’t know if I can meet these expectations.", botReply: "so u dont care about our relationship", next: "q4" },
    ],
  },

  // ====== Ending ======
{
  id: "q4",
  bot: [
    "whatever ig we’ll see what happens.",
    "thanks for having that chat with me."
  ],
  options: [],
  next: "end"
},

{
  id: "end",
  bot: "please click the Next button below to continue.",
  options: [],
  onEnter: function(){
      window.parent.postMessage("CHAT_END","*");
  }
}

];

/***********************
 * Realistic Typing System
 ************************/

const BOT_MIN_DELAY = 800;
const WORD_DELAY = 250;
const RANDOM_EXTRA = 800;

function calculateTypingTime(text) {
  if (!text) return 1000;
  const words = text.split(" ").length;
  return BOT_MIN_DELAY + words * WORD_DELAY + Math.random() * RANDOM_EXTRA;
}

const chatBox = document.getElementById("chatBox");
const optionsBox = document.getElementById("options");
const meta = document.getElementById("meta");
const typing = document.getElementById("typing");

meta.textContent = CONDITION_LABEL;

function append(role, text) {
  const row = document.createElement("div");
  row.className = `msg ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.appendChild(bubble);
  chatBox.appendChild(row);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function setOptions(options) {
  optionsBox.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "optBtn";
    btn.textContent = opt.text;
    btn.onclick = () => chooseOption(opt);
    optionsBox.appendChild(btn);
  });
}

function disableOptions() {
  const buttons = optionsBox.querySelectorAll("button");
  buttons.forEach(b => b.disabled = true);
}

function findTurn(id) {
  return TURNS.find(t => t.id === id);
}


function sendBotMessage(text, callback) {
  const delay = calculateTypingTime(text);

  typing.style.display = "block";

  setTimeout(() => {
    typing.style.display = "none";
    append("bot", text);

    if (callback) {
      setTimeout(callback, 1000 + Math.random() * 1000);
    }

  }, delay);
}

function sendMultipleBotMessages(messages, finalCallback) {
  let index = 0;

  function sendNext() {
    if (index >= messages.length) {
      if (finalCallback) finalCallback();
      return;
    }

    sendBotMessage(messages[index], () => {
      index++;
      sendNext();
    });
  }

  sendNext();
}

let currentTurnId = "greeting";

function renderTurn(turnId) {
  const turn = findTurn(turnId);
  currentTurnId = turnId;

  if (turn.onEnter) {
    turn.onEnter();
  }

  if (Array.isArray(turn.bot)) {
    sendMultipleBotMessages(turn.bot, () => {
      setOptions(turn.options);

      if (turn.next) {
        renderTurn(turn.next);
      }
    });
  } else {
    sendBotMessage(turn.bot, () => {
      setOptions(turn.options);

      if (turn.next) {
        renderTurn(turn.next);
      }
    });
  }
}

function chooseOption(opt) {
  disableOptions();
  append("user", opt.text);

  if (Array.isArray(opt.botReply)) {
    sendMultipleBotMessages(opt.botReply, () => {
      if (opt.next) renderTurn(opt.next);
    });
  } else if (opt.botReply) {
    sendBotMessage(opt.botReply, () => {
      if (opt.next) renderTurn(opt.next);
    });
  } else if (opt.next) {
    renderTurn(opt.next);
  }
}
