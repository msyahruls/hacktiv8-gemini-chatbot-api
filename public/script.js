const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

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
