
import './style.css'

document.querySelector('#app').innerHTML = `
  <main class="container">

    <header>
      <div class="robot">🤖👽👽🤖</div>
      <h1> AI Buddy</h1>
      <p>Your Personal AI Assistant</p>
      <span class="status">● System Ready</span>
    </header>

    <section class="chat-box">
      <div class="welcome">
        <h2>Hello! 👋</h2>
        <p>Ask me anything. I am ready to help you.</p>
      </div>

      <div id="answer">
        Your AI answer will appear here.
      </div>
    </section>

    <section class="input-area">
      <textarea id="question"
        placeholder="Type your question here..."></textarea>

      <div class="buttons">
        <button id="voice">🎤 Voice</button>
        <button id="ask">Ask AI →</button>
      </div>
    </section>

    <footer>
      <p>ECE AI Buddy | Powered by AI</p>
    </footer>

  </main>
`

const askButton = document.querySelector('#ask');
const questionInput = document.querySelector('#question');
const answerBox = document.querySelector('#answer');

askButton.addEventListener('click', async () => {
  const question = questionInput.value.trim();

  if (!question) {
    answerBox.textContent = 'Please type a question first!';
    return;
  }

  answerBox.textContent = 'Thinking...';

  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ question })
    });

    const raw = await response.text();
console.log("Server response:", response.status, raw);

let data;
try {
  data = JSON.parse(raw);
} catch {
  throw new Error("Server ne JSON nahi bheja. Status: " + response.status);
}

    if (!response.ok) {
      throw new Error(data.error || 'AI request failed');
    }

    answerBox.textContent = data.answer;

  } catch (error) {
    console.error(error);
    answerBox.textContent = 'Error: ' + error.message;
  }
});
