/* global lucide */
const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const chatWindow = document.getElementById("chat-window");
const chatToggle = document.getElementById("chat-toggle");
const closeChat = document.getElementById("close-chat");

// Hero Search Elements
const heroForm = document.getElementById("hero-search-form");
const heroInput = document.getElementById("hero-input");
const quickPromptsContainer = document.getElementById("quick-prompts");

// MOCK DATA BUKU
const MOCK_BOOKS = [
  { id: 1, title: "Laskar Pelangi", author: "Andrea Hirata", category: "Fiksi", year: 2005, description: "Kisah perjuangan sepuluh anak di Belitung.", cover: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=300&h=400&fit=crop" },
  { id: 2, title: "Bumi", author: "Tere Liye", category: "Fantasi", year: 2014, description: "Petualangan di dunia paralel.", cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=300&h=400&fit=crop" },
  { id: 3, title: "Filosofi Teras", author: "Henry Manampiring", category: "Self-Help", year: 2018, description: "Penerapan Stoikisme dalam kehidupan modern.", cover: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?q=80&w=300&h=400&fit=crop" },
  { id: 4, title: "Sapiens", author: "Yuval Noah Harari", category: "Sejarah", year: 2011, description: "Sejarah singkat umat manusia.", cover: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=300&h=400&fit=crop" },
  { id: 5, title: "Atomic Habits", author: "James Clear", category: "Self-Help", year: 2018, description: "Cara kecil untuk membangun kebiasaan baik.", cover: "https://images.unsplash.com/photo-1592492159418-39f319320569?q=80&w=300&h=400&fit=crop" },
  { id: 6, title: "Negeri 5 Menara", author: "Ahmad Fuadi", category: "Fiksi", year: 2009, description: "Kehidupan santri di pondok Madani.", cover: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?q=80&w=300&h=400&fit=crop" },
];

const QUICK_PROMPTS = [
  "Rekomendasi buku motivasi?",
  "Buku fantasi terbaik",
  "Cara membangun kebiasaan baru",
  "Buku klasik tentang kehidupan"
];

// Render Books
function renderBooks(books) {
  const grid = document.getElementById("book-grid");
  grid.innerHTML = books.map(book => `
    <div class="group flex flex-col h-full cursor-pointer">
      <div class="relative aspect-[2/3] rounded-2xl overflow-hidden mb-4 shadow-xl group-hover:-translate-y-2 transition-all duration-500">
        <img src="${book.cover}" alt="${book.title}" class="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all">
        <div class="absolute top-3 right-3 bg-white/90 backdrop-blur p-1.5 rounded-lg shadow-sm">
          <i data-lucide="star" width="14" height="14" class="text-amber-600 fill-amber-600"></i>
        </div>
        <div class="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <button class="w-full bg-white text-amber-800 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider">
            Pinjam Sekarang
          </button>
        </div>
      </div>
      <h3 class="font-black text-stone-800 text-sm leading-snug mb-1 group-hover:text-amber-800 transition-colors uppercase tracking-tight">${book.title}</h3>
      <p class="text-[11px] font-bold text-stone-400 mb-3 uppercase tracking-widest">${book.author}</p>
      <div class="mt-auto flex items-center justify-between border-t border-stone-100 pt-3">
        <span class="text-[10px] font-black text-amber-800 uppercase bg-amber-50 px-2 py-1 rounded tracking-widest">
          ${book.category}
        </span>
      </div>
    </div>
  `).join('');
  
  // Re-initialize icons for newly added elements
  lucide.createIcons();
}

// Render Quick Prompts
function renderQuickPrompts() {
  quickPromptsContainer.innerHTML = QUICK_PROMPTS.map(prompt => `
    <button 
      onclick="handleQuickPrompt('${prompt}')"
      class="bg-white hover:bg-amber-50 border border-stone-200 hover:border-amber-200 px-4 py-2 rounded-full text-xs font-bold text-stone-600 hover:text-amber-800 transition-all shadow-sm"
    >
      + ${prompt}
    </button>
  `).join('');
}

// Initialize View
renderBooks(MOCK_BOOKS);
renderQuickPrompts();
lucide.createIcons(); // Load Icons

// Handle Quick Prompt Click (Global function for onclick)
window.handleQuickPrompt = (text) => {
  openChat();
  handleChatSubmit(text);
};

// Handle Hero Search Submit
heroForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = heroInput.value.trim();
  if (!text) return;
  
  openChat();
  handleChatSubmit(text);
  heroInput.value = "";
});

// Handle Chat Form Submit
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const userMessage = input.value.trim();
  if (!userMessage) return;
  
  handleChatSubmit(userMessage);
  input.value = "";
});

async function handleChatSubmit(message) {
  appendMessage("user", message);

  const loadingId = `loading-${Date.now()}`;
  appendLoadingMessage(loadingId);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        conversation: [{ role: "user", text: message }],
      }),
    });

    if (!response.ok) throw new Error("Network response was not ok");

    const data = await response.json();

    const loadingMsg = document.getElementById(loadingId);
    if (loadingMsg) {
      console.log(data.result)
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
}

// Toggle Chat Logic
chatToggle.addEventListener('click', openChat);

function openChat() {
  const isHidden = chatWindow.classList.contains('hidden');
  if (isHidden) {
    chatWindow.classList.remove('hidden');
    chatToggle.style.display = 'none'; // Hide button when chat opens
    
    // Add welcome message if chat is empty
    if (chatBox.children.length === 0) {
      appendMessage("bot", "Halo! Saya Libro, Pustakawan AI Anda. Saya bisa membantu Anda mencari buku berdasarkan tema, perasaan, atau topik tertentu. Apa yang ingin Anda baca hari ini?");
    }
  }
}

closeChat.addEventListener('click', () => {
  chatWindow.classList.add('hidden');
  chatToggle.style.display = 'flex'; // Show button again
});

function appendLoadingMessage(id) {
  const msg = document.createElement("div");
  msg.classList.add("message", "bot");
  msg.id = id;
  
  // Create loading dots animation
  msg.innerHTML = `
    <div class="flex items-center gap-2">
      <div class="loading-dots">
        <div></div><div></div><div></div>
      </div>
      <span class="text-xs text-slate-400 font-bold uppercase tracking-widest">Libro Memproses...</span>
    </div>
  `;
  
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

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
  // 1. Sanitize HTML (Basic prevention)
  let sanitized = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const lines = sanitized.split('\n');
  let output = '';
  let inList = false;

  // Helper untuk formatting inline (Bold, Italic)
  const formatInline = (str) => {
    return str
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/`(.*?)`/g, "<code>$1</code>");
  };

  lines.forEach(line => {
    const trimmed = line.trim();

    // Handle Empty Lines (Reset list state)
    if (!trimmed) {
      if (inList) { output += '</ul>'; inList = false; }
      return;
    }

    // Handle Headers
    if (trimmed.startsWith('### ')) {
      if (inList) { output += '</ul>'; inList = false; }
      output += `<h3>${formatInline(trimmed.substring(4))}</h3>`;
      return;
    }
    // Handle Horizontal Rule
    if (trimmed === '---' || trimmed === '***') {
      if (inList) { output += '</ul>'; inList = false; }
      output += '<hr>';
      return;
    }

    // Handle Lists (Unordered)
    const listMatch = trimmed.match(/^[-*]\s+(.*)/);
    if (listMatch) {
      if (!inList) { output += '<ul>'; inList = true; }
      output += `<li>${formatInline(listMatch[1])}</li>`;
      return;
    }

    // Handle Normal Paragraphs
    if (inList) { output += '</ul>'; inList = false; }
    output += `<p>${formatInline(line)}</p>`;
  });

  if (inList) output += '</ul>';
  return output;
}
