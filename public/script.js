/* global lucide */
const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const chatWindow = document.getElementById("chat-window");
const chatToggle = document.getElementById("chat-toggle");
const closeChat = document.getElementById("close-chat");
const searchInput = document.getElementById("book-search");

// MOCK DATA BUKU
const MOCK_BOOKS = [
  { id: 1, title: "Laskar Pelangi", author: "Andrea Hirata", category: "Fiksi", cover: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=300&h=400&fit=crop" },
  { id: 2, title: "Bumi", author: "Tere Liye", category: "Fantasi", cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=300&h=400&fit=crop" },
  { id: 3, title: "Filosofi Teras", author: "Henry Manampiring", category: "Self-Help", cover: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?q=80&w=300&h=400&fit=crop" },
  { id: 4, title: "Sapiens", author: "Yuval Noah Harari", category: "Sejarah", cover: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=300&h=400&fit=crop" },
  { id: 5, title: "Atomic Habits", author: "James Clear", category: "Self-Help", cover: "https://images.unsplash.com/photo-1592492159418-39f319320569?q=80&w=300&h=400&fit=crop" },
  { id: 6, title: "Negeri 5 Menara", author: "Ahmad Fuadi", category: "Fiksi", cover: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?q=80&w=300&h=400&fit=crop" },
];

// Render Books
function renderBooks(books) {
  const grid = document.getElementById("book-grid");
  grid.innerHTML = books.map(book => `
    <div class="book-card">
      <img src="${book.cover}" alt="${book.title}" class="book-cover">
      <h3 class="book-title">${book.title}</h3>
      <p class="book-author">${book.author}</p>
      <span class="book-category">${book.category}</span>
    </div>
  `).join('');
}

// Filter Books
searchInput.addEventListener('input', (e) => {
  const term = e.target.value.toLowerCase();
  const filtered = MOCK_BOOKS.filter(book => 
    book.title.toLowerCase().includes(term) || 
    book.author.toLowerCase().includes(term) ||
    book.category.toLowerCase().includes(term)
  );
  renderBooks(filtered);
});

// Initialize View
renderBooks(MOCK_BOOKS);
lucide.createIcons(); // Load Icons

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage("user", userMessage);
  input.value = "";

  const loadingId = `loading-${Date.now()}`;
  appendMessage("bot", "Thinking...", loadingId);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        conversation: [{ role: "user", text: userMessage }],
      }),
    });

    if (!response.ok) throw new Error("Network response was not ok");

    const data = await response.json();

    const loadingMsg = document.getElementById(loadingId);
    if (loadingMsg) {
      loadingMsg.innerHTML = parseMarkdown(
        data.result || "Sorry, no response received.",
      );
      loadingMsg.removeAttribute("id");
    }
  } catch (error) {
    console.error("Error:", error);
    const loadingMsg = document.getElementById(loadingId);
    if (loadingMsg) {
      loadingMsg.textContent = "Failed to get response from server.";
    } else {
      appendMessage("bot", "Failed to get response from server.");
    }
  }
});

// Toggle Chat Logic
chatToggle.addEventListener('click', () => {
  const isHidden = chatWindow.classList.contains('hidden');
  if (isHidden) {
    chatWindow.classList.remove('hidden');
    chatToggle.style.display = 'none'; // Hide button when chat opens
    
    // Add welcome message if chat is empty
    if (chatBox.children.length === 0) {
      appendMessage("bot", "Halo! Saya Pustakawan AI Anda. Ada yang bisa saya bantu cari hari ini?");
    }
  }
});

closeChat.addEventListener('click', () => {
  chatWindow.classList.add('hidden');
  chatToggle.style.display = 'flex'; // Show button again
});

function appendMessage(sender, text, id = null) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);

  if (sender === "bot") {
    msg.innerHTML = parseMarkdown(text);
  } else {
    msg.textContent = text;
  }

  if (id) msg.id = id;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function parseMarkdown(text) {
  let html = text;

  // Headers (### Header)
  html = html.replace(/^### (.*$)/gim, "<h3>$1</h3>")
    .replace(/^## (.*$)/gim, "<h2>$1</h2>")
    .replace(/^# (.*$)/gim, "<h1>$1</h1>");

  // Lists (Bulleted & Numbered) - Menambahkan \s* agar support indentasi
  html = html.replace(/^\s*[*-]\s+(.*$)/gim, "<li>$1</li>");
  html = html.replace(/^\s*\d+\.\s+(.*$)/gim, "<li>$1</li>");

  // Horizontal Rule
  html = html.replace(/^\s*---\s*$/gim, "<hr>");

  // Bold & Italic
  html = html.replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>");
  html = html.replace(/\*(.*?)\*/gim, "<em>$1</em>");

  // Newlines
  html = html.replace(/\n/g, "<br>");

  return html;
}
