
import './style.css'

document.querySelector('#app').innerHTML = `
  <main class="container">

    <header>
      <div class="robot">🤖👽👽🤖</div>
      <h1>AI Buddy</h1>
      <p>Your Personal AI Assistant</p>
      <span class="status">● System Ready</span>
    </header>

    <section class="chat-box">

      <div class="welcome">
        <h2>Hello! 👋</h2>
        <p>Ask me anything. I am ready to help you.</p>
      </div>

      <div id="history"></div>

    </section>

    <section class="input-area">
      <textarea id="question"
        placeholder="Type your question here..."></textarea>

      <div class="buttons">
        <button id="voice">🎤 Voice</button>
        <button id="ask">Ask AI →</button>
        <button id="clear">🗑 Clear Chat</button>
      </div>

      <p id="voiceStatus" aria-live="polite"></p>
    </section>

    <footer>
      <p>ECE AI Buddy | Powered by AI</p>
    </footer>

  </main>
`

const askButton = document.querySelector('#ask');
const questionInput = document.querySelector('#question');
const historyBox = document.querySelector('#history');
const clearButton = document.querySelector('#clear');
// ---------------------------------
// VOICE OUTPUT: Text to Speech
// ---------------------------------

function speakAnswer(text, button) {

  // Check browser support
  if (!('speechSynthesis' in window)) {
    alert('Voice output is not supported in this browser.');
    return;
  }

  // Stop previous speech
  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);

  speech.lang = 'en-IN';
  speech.rate = 1;
  speech.pitch = 1;
if (!button) return;
  button.textContent = '🔊 Speaking...';

  speech.onend = () => {
    button.textContent = '🔊 Speak';
  };

  speech.onerror = () => {
    button.textContent = '🔊 Speak';
  };

  window.speechSynthesis.speak(speech);
}
const voiceButton = document.querySelector('#voice');
const voiceStatus = document.querySelector('#voiceStatus');

// Chat history load from browser storage
let chatHistory = JSON.parse(
  localStorage.getItem('aiBuddyHistory') || '[]'
);

function displayHistory() {
  historyBox.innerHTML = '';

  chatHistory.forEach((chat) => {
    const question = document.createElement('p');
    question.textContent = 'You: ' + chat.question;

    const answer = document.createElement('p');
answer.textContent = 'AI Buddy: ' + chat.answer;

const speakButton = document.createElement('button');
speakButton.textContent = '🔊 Speak';

speakButton.addEventListener('click', () => {
  speakAnswer(chat.answer, speakButton);
});

historyBox.appendChild(question);
historyBox.appendChild(answer);
historyBox.appendChild(speakButton);
  });

  localStorage.setItem(
    'aiBuddyHistory',
    JSON.stringify(chatHistory)
  );
}


// ---------------------------------
// VOICE INPUT: Speech to Text
// ---------------------------------

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;

if (SpeechRecognition) {

  recognition = new SpeechRecognition();

  recognition.lang = 'en-IN';
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onstart = () => {
    isListening = true;
    voiceButton.textContent = '⏹ Stop Listening';
    voiceStatus.textContent = '🎤 Listening...';
  };

  recognition.onresult = (event) => {
    let transcript = '';

    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }

    questionInput.value = transcript;
  };

  recognition.onerror = (event) => {
    voiceStatus.textContent =
      'Voice error: ' + event.error;
  };

  recognition.onend = () => {
    isListening = false;
    voiceButton.textContent = '🎤 Voice';

    if (voiceStatus.textContent === '🎤 Listening...') {
      voiceStatus.textContent = 'Voice input complete.';
    }
  };

  voiceButton.addEventListener('click', () => {

    if (isListening) {
      recognition.stop();
      return;
    }

    try {
      recognition.start();
    } catch (error) {
      voiceStatus.textContent =
        'Could not start microphone. Try again.';
    }

  });

} else {

  voiceButton.disabled = true;
  voiceStatus.textContent =
    'Speech recognition is not supported in this browser.';
}

// ---------------------------------
// ASK AI: Send question to backend
// ---------------------------------

askButton.addEventListener('click', async () => {

  const question = questionInput.value.trim();

  if (!question) {
    alert('Please enter or speak a question first!');
    return;
  }

  // Stop listening before sending the question
  if (isListening && recognition) {
    recognition.stop();
  }

  askButton.disabled = true;
  askButton.textContent = 'Thinking...';

  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ question })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'AI request failed');
    }

    chatHistory.push({
      question: question,
      answer: data.answer
    });

    displayHistory();

const lastSpeakButton = historyBox.querySelector('button:last-child');
speakAnswer(data.answer, lastSpeakButton);

    questionInput.value = '';
    voiceStatus.textContent = '';

  } catch (error) {
    console.error(error);
    alert('Error: ' + error.message);

  } finally {
    askButton.disabled = false;
    askButton.textContent = 'Ask AI →';
  }
});

// ---------------------------------
// CLEAR CHAT
// ---------------------------------

clearButton.addEventListener('click', () => {
  chatHistory = [];
});
