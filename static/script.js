const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Array to store the conversation history
let conversationHistory = [];

form.addEventListener('submit', function(e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  // Add user message to history
  conversationHistory.push({ role: 'user', message: userMessage });

  const thinkingMessage = appendMessage('bot', 'Thinking...');
  input.value = '';

  // Make the API request
  fetch('/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      conversation: conversationHistory // Send the whole history
    })
  })
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    if (data && data.success && data.data) {
      // Replace "Thinking..." with the actual response
      thinkingMessage.textContent = data.data;
      // Add AI response to history
      conversationHistory.push({ role: 'model', message: data.data });
    } else {
      // Handle the case where no result was received
      thinkingMessage.textContent = 'Sorry, no response received.';
      // Remove the last user message from history on failure
      conversationHistory.pop();
    }
  })
  .catch(error => {
    console.error('Error fetching response:', error);
    conversationHistory.pop(); // Remove the last user message from history on error
    if (thinkingMessage) {
      thinkingMessage.textContent = 'Failed to get response from server.';
    } else {
      // If thinkingMessage is null, it means there was an error before the message was added
      const errorMsg = document.createElement('div');
      errorMsg.classList.add('message', 'bot');
      errorMsg.textContent = 'Failed to get response from server.';
      chatBox.appendChild(errorMsg);
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  });
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;

  return msg; // Return the message element
}
