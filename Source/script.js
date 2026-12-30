"use strict";

/* ============================================================
   INLINE SVG ICONS (100% Offline, Zero CDN Dependency)
   ============================================================ */

const ICONS = {
  bot: `<span class="ctc-monogram ctc-monogram-sm" aria-hidden="true">CTC</span>`,
  copy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  check: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  pencil: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>`,
  trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
  refresh: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
  send: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>`,
  message: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  moon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9 9 9 0 0 0 9 9z"/></svg>`,
  sun: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  eye: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>`,
};

/* ============================================================
   ELEMENTS & STATE
   ============================================================ */

const input = document.getElementById("promptInput");
const form = document.getElementById("promptForm");
const chat = document.getElementById("chat");
const navItems = document.querySelectorAll(".nav-item[data-section]");
const sections = document.querySelectorAll(".content-section");
const exitBtn = document.getElementById("exitBtn");
const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistoryButton");
const newChatButton = document.querySelector('[data-section="chat-section"]');

let requestInProgress = false;
let activeRequestController = null;
let activeConversationId = null;
let backendHistorySessions = [];
let adminUnlocked = false;
let kbCurrentPage = 1;
const KB_ITEMS_PER_PAGE = 10;
let kbActiveCategory = "all";
let knowledgeItems = [];
let editingQuestion = "";
let selectedFile = null;
let fileRequestBusy = false;
let refreshRequestBusy = false;
let userTypingRow = null;
let maxUploadBytes = 15 * 1024 * 1024;
let statelessMode = false;

function formatUploadLimitLabel(bytes) {
  const mb = bytes / (1024 * 1024);
  return Number.isInteger(mb) ? `${mb} MB` : `${mb.toFixed(1)} MB`;
}

async function loadServerConfig() {
  try {
    const response = await fetch("/api/rag/status", { headers: { Accept: "application/json" } });
    if (!response.ok) return;
    const data = await response.json();
    if (data && typeof data.max_upload_bytes === "number" && data.max_upload_bytes > 0) {
      maxUploadBytes = data.max_upload_bytes;
    }
    if (data && typeof data.stateless_mode === "boolean") {
      statelessMode = data.stateless_mode;
    }
  } catch (error) {
    console.warn("Server config check skipped:", error);
  }
}

function collectConversationHistory(editedEntryId = "") {
  if (!chat) return [];
  const rows = chat.querySelectorAll(".message-row.assistant-row[data-question]");
  const records = [];
  for (const row of rows) {
    if (row.classList.contains("loading-message") || row.classList.contains("connection-error-message")) {
      continue;
    }
    if (editedEntryId && String(row.dataset.entryId || "") === String(editedEntryId)) {
      break;
    }
    const question = String(row.dataset.question || "").trim();
    const answer = String(row.querySelector(".assistant-content")?.innerText || "").trim();
    if (question && answer) {
      records.push({
        question: question.slice(0, 4000),
        answer: answer.slice(0, 4000),
      });
    }
  }
  return records.slice(-10);
}

/* ============================================================
   STORAGE & SAFE UTILITIES
   ============================================================ */

function getStorageItem(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.warn("Storage read failed:", error);
    return null;
  }
}

function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn("Storage write failed:", error);
    return false;
  }
}

function removeStorageItem(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn("Storage remove failed:", error);
  }
}

const _escapeHtmlMap = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;",
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => _escapeHtmlMap[char]);
}

function safeExternalUrl(rawUrl) {
  const value = String(rawUrl || "").trim();
  if (!value) return "#";
  try {
    const parsed = new URL(value, window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch (_) {
    // Reject malformed URLs
  }
  return "#";
}

function showToast(message, type = "normal") {
  const region = document.getElementById("toastRegion");
  const container = region || document.body;
  const existing = document.getElementById("chatbotFeatureToast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "chatbotFeatureToast";
  const typeClass =
    type === "error" ? "is-error" : type === "success" ? "is-success" : "";
  toast.className = `chatbot-feature-toast ${typeClass}`.trim();
  toast.textContent = String(message || "");
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.classList.add("hide");
    window.setTimeout(() => toast.remove(), 220);
  }, 3000);
}

/* ============================================================
   NATIVE <dialog> HELPERS (Progressive Light-Dismiss Fallback)
   ============================================================ */

function attachLightDismissFallback(dialog) {
  if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
  if (dialog.dataset.lightDismissBound === "true") return;
  dialog.dataset.lightDismissBound = "true";

  const isOutside = (e) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (e) => {
    pressedOutside = isOutside(e);
  });
  dialog.addEventListener("pointerup", (e) => {
    if (pressedOutside && isOutside(e)) {
      dialog.close();
    }
    pressedOutside = false;
  });
}

function createConfirmDialog({ title, description, previewText = "", confirmLabel, danger = false, solidDanger = false, onConfirm }) {
  const dialog = document.createElement("dialog");
  dialog.className = "apple-dialog confirm-dialog";
  dialog.setAttribute("closedby", "any");
  const headingId = `dlg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  dialog.setAttribute("aria-labelledby", headingId);

  const previewHtml = previewText
    ? `<div class="confirm-preview-box">${escapeHtml(previewText)}</div>`
    : "";
  const confirmClass = solidDanger
    ? "btn-danger-solid"
    : danger
      ? "history-action-btn danger"
      : "btn-primary";

  dialog.innerHTML = `
    <div class="apple-dialog-surface" tabindex="-1">
      <h1 id="${headingId}" class="dialog-title">${escapeHtml(title)}</h1>
      <p class="dialog-desc">${escapeHtml(description)}</p>
      ${previewHtml}
      <div class="kb-actions-group">
        <button type="button" class="btn-secondary" data-dialog-action="cancel">Cancel</button>
        <button type="button" class="${confirmClass}" data-dialog-action="confirm">${escapeHtml(confirmLabel)}</button>
      </div>
    </div>
  `;

  attachLightDismissFallback(dialog);

  dialog.querySelector('[data-dialog-action="cancel"]').addEventListener("click", () => {
    dialog.returnValue = "cancel";
    dialog.close();
  });
  dialog.querySelector('[data-dialog-action="confirm"]').addEventListener("click", () => {
    dialog.returnValue = "confirm";
    dialog.close();
  });
  dialog.addEventListener("close", () => {
    const val = dialog.returnValue;
    dialog.returnValue = "";
    dialog.remove();
    if (val === "confirm" && typeof onConfirm === "function") {
      onConfirm();
    }
  });

  document.body.appendChild(dialog);
  dialog.showModal();
  dialog.querySelector(".apple-dialog-surface")?.focus({ preventScroll: true });
}

/* ============================================================
   TIME & DATE PARSING
   ============================================================ */

function getCurrentTime() {
  try {
    const userTimezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: userTimezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
  } catch (_) {
    return new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }
}

function formatDisplayDateTime(raw) {
  const str = String(raw || "").trim();
  if (!str) return "";
  const m = str.match(/^(\d{1,2}\s+[A-Za-z]{3}\s+\d{4})[,·\s]+0?(\d{1,2}:\d{2})\s*([AaPp][Mm])$/);
  if (m) {
    return `${m[1]} \u00B7 ${m[2]} ${m[3].toUpperCase()}`;
  }
  return str;
}

function getCurrentDateTime() {
  try {
    const userTimezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
    const raw = new Date().toLocaleString("en-IN", {
      timeZone: userTimezone,
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return formatDisplayDateTime(raw);
  } catch (_) {
    return formatDisplayDateTime(new Date().toLocaleString());
  }
}

function parseHistoryTimestamp(dateText) {
  if (!dateText || typeof dateText !== "string") return 0;
  const cleaned = dateText.replace(/[,·]/g, " ").replace(/\s+/g, " ").trim();
  const parsed = Date.parse(cleaned);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/* ============================================================
   API & ENGINE CONNECTION STATUS
   ============================================================ */

function updateApiStatus(state) {
  const badge = document.getElementById("apiConnectionBadge");
  if (!badge) return;

  badge.classList.remove("online", "offline", "checking");
  if (state === "offline") {
    badge.hidden = false;
    badge.classList.add("offline");
    badge.textContent = "Offline";
  } else if (state === "connecting") {
    badge.hidden = false;
    badge.classList.add("checking");
    badge.textContent = "Connecting...";
  } else {
    badge.hidden = true;
    badge.textContent = "";
  }
}

function updateSendButtonState() {
  const sendButton = form?.querySelector('button[type="submit"]');
  if (!sendButton) return;
  const hasText = Boolean(input && input.value.trim().length > 0);
  const hasFile = Boolean(selectedFile);
  sendButton.disabled = requestInProgress || fileRequestBusy || (!hasText && !hasFile);
}

function markApiOnline() {
  updateApiStatus("online");
}

function markApiOffline() {
  updateApiStatus("offline");
}

function markApiChecking() {
  updateApiStatus("checking");
}

function markApiConnecting() {
  updateApiStatus("connecting");
}

/* ============================================================
   HTML SANITIZER & CITATION FORMATTER
   ============================================================ */

const WELCOME_HERO_HTML = `
  <div class="welcome-state chat-welcome-hero">
    <span class="welcome-hero-badge" aria-hidden="true"><span class="ctc-monogram ctc-monogram-lg">CTC</span></span>
    <h2>What can I help with?</h2>
    <p>Ask about campus info, study help, or anything on the web.</p>
    <div class="starter-prompts-grid" aria-label="Starter questions">
      <button type="button" class="starter-prompt-card" data-prompt="What are the courses and fee structure in Creative Techno College?">
        <span>Courses &amp; fee structure</span>
        <svg class="starter-prompt-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 17 17 7" />
          <path d="M7 7h10v10" />
        </svg>
      </button>
      <button type="button" class="starter-prompt-card" data-prompt="What is the admission process and important dates for Creative Techno College?">
        <span>Admission process &amp; dates</span>
        <svg class="starter-prompt-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 17 17 7" />
          <path d="M7 7h10v10" />
        </svg>
      </button>
      <button type="button" class="starter-prompt-card" data-prompt="What are the college timings and contact details?">
        <span>Campus timings &amp; contacts</span>
        <svg class="starter-prompt-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 17 17 7" />
          <path d="M7 7h10v10" />
        </svg>
      </button>
      <button type="button" class="starter-prompt-card" data-prompt="Explain recursion with an example">
        <span>Explain recursion with an example</span>
        <svg class="starter-prompt-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 17 17 7" />
          <path d="M7 7h10v10" />
        </svg>
      </button>
    </div>
  </div>
`;

function upgradeLegacyIcons(root) {
  if (!root) return;
  root.querySelectorAll("i[data-lucide]").forEach((el) => {
    const name = el.getAttribute("data-lucide");
    const map = {
      copy: ICONS.copy,
      check: ICONS.check,
      pencil: ICONS.pencil,
      "trash-2": ICONS.trash,
      "refresh-cw": ICONS.refresh,
      send: ICONS.send,
      "message-square": ICONS.message,
    };
    if (map[name]) {
      const span = document.createElement("span");
      span.innerHTML = map[name];
      if (span.firstElementChild) {
        el.replaceWith(span.firstElementChild);
      }
    }
  });
}

function repairChatAvatars(container = document) {
  if (!container) return;
  container.querySelectorAll(".assistant-avatar").forEach((avatar) => {
    if (!avatar.querySelector("svg") || avatar.querySelector("svg.lucide-bot")) {
      avatar.innerHTML = ICONS.bot;
    }
  });
  upgradeLegacyIcons(container);
}

function transformAssistantCitations(container, ownerDoc = document) {
  if (!container) return;

  const firstEl = container.firstElementChild;
  if (
    firstEl &&
    container.children.length > 1 &&
    /^(P|H[1-4])$/.test(firstEl.tagName) &&
    firstEl.textContent.trim().replace(/:$/, "").toLowerCase() === "answer"
  ) {
    firstEl.remove();
  }

  const citeRegex = /[ \t]*[【\[]\s*Source\s*(\d+)\s*[】\]](?![ \t]*\()/gi;
  const walker = ownerDoc.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || (!node.nodeValue.includes("Source") && !node.nodeValue.includes("source"))) {
      continue;
    }
    const parentEl = node.parentElement;
    if (parentEl && parentEl.closest("pre, code, a, sup")) {
      continue;
    }
    textNodes.push(node);
  }

  textNodes.forEach((textNode) => {
    const raw = textNode.nodeValue;
    citeRegex.lastIndex = 0;
    let match;
    let lastIndex = 0;
    let replaced = false;
    const frag = ownerDoc.createDocumentFragment();

    while ((match = citeRegex.exec(raw)) !== null) {
      replaced = true;
      if (match.index > lastIndex) {
        frag.appendChild(ownerDoc.createTextNode(raw.slice(lastIndex, match.index)));
      }
      const sup = ownerDoc.createElement("sup");
      sup.className = "inline-cite";
      sup.textContent = match[1];
      frag.appendChild(sup);
      lastIndex = match.index + match[0].length;
    }

    if (replaced) {
      if (lastIndex < raw.length) {
        frag.appendChild(ownerDoc.createTextNode(raw.slice(lastIndex)));
      }
      textNode.parentNode.replaceChild(frag, textNode);
    }
  });
}

function normalizeAssistantTables(container, ownerDoc = document) {
  if (!container) return;
  container.querySelectorAll("table").forEach((table) => {
    const headerRow = table.querySelector("thead tr") || table.querySelector("tr");
    const bodyRows = [...table.querySelectorAll("tbody tr")];
    if (headerRow && bodyRows.length) {
      const headerCells = [...headerRow.children];
      const colCount = headerCells.length;
      if (colCount > 1) {
        let keepCount = colCount;
        while (keepCount > 1) {
          const colIdx = keepCount - 1;
          const allEmpty = bodyRows.every((row) => {
            const cell = row.children[colIdx];
            return !cell || cell.textContent.replace(/\u00a0/g, " ").trim() === "";
          });
          if (!allEmpty) break;
          keepCount -= 1;
        }
        if (keepCount < colCount) {
          table.querySelectorAll("tr").forEach((row) => {
            while (row.children.length > keepCount) {
              row.lastElementChild.remove();
            }
          });
        }
      }
    }

    const finalHeaderRow = table.querySelector("thead tr") || table.querySelector("tr");
    const finalBodyRows = [...table.querySelectorAll("tbody tr")];
    if (finalHeaderRow && finalBodyRows.length) {
      const colClasses = [...finalHeaderRow.children].map((th) => {
        const label = (th.textContent || "").trim().toLowerCase();
        if (/^(programme|program|course)\b/.test(label)) return "col-programme";
        if (/^level\b/.test(label)) return "col-level";
        if (/^duration\b/.test(label)) return "col-duration";
        if (/fee|tuition|cost|price|amount/.test(label)) return "col-fee";
        if (/seats?|count|intake|year|semester/.test(label)) return "col-numeric";
        return "";
      });
      [...finalHeaderRow.children].forEach((th, idx) => {
        if (colClasses[idx]) th.classList.add(colClasses[idx]);
      });
      finalBodyRows.forEach((row) => {
        [...row.children].forEach((td, idx) => {
          if (colClasses[idx]) td.classList.add(colClasses[idx]);
        });
      });
      if (colClasses.some(Boolean)) {
        table.classList.add("is-data-table");
      }
    }

    const parent = table.parentElement;
    if (parent && !parent.classList.contains("assistant-table-scroll")) {
      const scrollWrap = ownerDoc.createElement("div");
      scrollWrap.className = "assistant-table-scroll";
      parent.insertBefore(scrollWrap, table);
      scrollWrap.appendChild(table);
    }
  });
}

function stripMarkdownToSnippet(raw) {
  if (!raw || typeof raw !== "string") return "";
  return raw
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\|[-:\s]+\|/g, " ")
    .replace(/\|/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_~#>]+/g, " ")
    .replace(/^[•·◦▪▫–—-]\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getAssistantReplySnippet(item) {
  if (!item) return "";
  let raw = "";
  if (typeof item.assistantPreview === "string" && item.assistantPreview.trim()) {
    raw = item.assistantPreview;
  } else if (item.backendSession && Array.isArray(item.backendSession.messages) && item.backendSession.messages[0]?.answer) {
    raw = item.backendSession.messages[0].answer;
  } else if (item.html && typeof item.html === "string") {
    try {
      const doc = new DOMParser().parseFromString(item.html, "text/html");
      const firstAssistant = doc.querySelector(".assistant-content");
      if (firstAssistant) raw = firstAssistant.textContent || "";
    } catch (_) {}
  }
  const clean = stripMarkdownToSnippet(raw);
  const titleClean = stripMarkdownToSnippet(item.title || item.message || "");
  if (!clean || clean.toLowerCase() === titleClean.toLowerCase()) return "";
  return clean;
}

function formatAssistantText(value) {
  let source = String(value || "").trim();
  if (!source) return "";

  if (typeof DOMPurify !== "undefined" && typeof DOMPurify.addHook === "function" && !window.__domPurifyHookAdded) {
    DOMPurify.addHook("afterSanitizeAttributes", (node) => {
      if (node.tagName === "A" && node.hasAttribute("href")) {
        node.setAttribute("target", "_blank");
        node.setAttribute("rel", "noopener noreferrer");
      }
    });
    window.__domPurifyHookAdded = true;
  }

  const strippedAnswer = source
    .replace(/^(?:(?:#{1,4}[ \t]+Answer:?|[ \t]*\*\*Answer:?\*\*|[ \t]*__Answer:?__|[ \t]*Answer:)[ \t]*\r?\n+)+/i, "")
    .trim();
  if (strippedAnswer) {
    source = strippedAnswer;
  }

  source = source.replace(/^([ \t]*)[•·◦▪▫][ \t]+/gm, "$1- ");
  source = source.replace(/^([ \t]*[-*+][ \t]+)[•·◦▪▫–—][ \t]*/gm, "$1");

  try {
    let html = "";
    if (typeof marked !== "undefined" && typeof DOMPurify !== "undefined") {
      const parsed = typeof marked.parse === "function"
        ? marked.parse(source, { breaks: true, gfm: true })
        : marked(source, { breaks: true, gfm: true });
      html = DOMPurify.sanitize(parsed);
    } else {
      html = `<p>${escapeHtml(source).replace(/\n/g, "<br>")}</p>`;
    }

    html = html.replace(/(<li[^>]*>\s*(?:<p[^>]*>\s*)?)[•·◦▪▫–—]\s*/gi, "$1");

    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;
    transformAssistantCitations(wrapper, document);
    normalizeAssistantTables(wrapper, document);
    return wrapper.innerHTML;
  } catch (e) {
    console.warn("Markdown formatting failed:", e);
    return `<p>${escapeHtml(source).replace(/\n/g, "<br>")}</p>`;
  }
}

function sanitizeStoredHtml(html) {
  if (!html || typeof html !== "string") return "";

  try {
    let sanitizedHtml = html;
    if (typeof DOMPurify !== "undefined" && typeof DOMPurify.sanitize === "function") {
      sanitizedHtml = DOMPurify.sanitize(html, {
        ADD_ATTR: [
          "target",
          "rel",
          "data-lucide",
          "data-formatted",
          "data-question",
          "data-entry-id",
          "aria-label",
          "title",
          "type",
        ],
        ADD_TAGS: ["button", "i", "sup"],
        ALLOW_UNKNOWN_PROTOCOLS: false,
      });
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(sanitizedHtml, "text/html");

    doc.querySelectorAll(".assistant-content").forEach((contentEl) => {
      transformAssistantCitations(contentEl, doc);
      normalizeAssistantTables(contentEl, doc);
    });

    doc.querySelectorAll(".source-badge").forEach((badge) => {
      badge.textContent = badge.textContent
        .replace(/[\u{1F300}-\u{1FAFF}\u26A1\u2700-\u27BF]/gu, "")
        .replace("Campus Offline Core", "Offline Core")
        .replace("Web-Grounded AI", "Web-Grounded")
        .replace("AI + Campus FAQs", "Campus FAQs + AI")
        .replace(/Groq AI\s*\(.*\)/, "Groq AI")
        .trim();
    });

    doc.querySelectorAll(
      "script, iframe, object, embed, form, style, link, meta, base, math, img.user-image-preview, .user-edit-container, .user-reaction-actions, .like-btn, .retry-chat-btn",
    ).forEach((el) => el.remove());

    doc.querySelectorAll("svg script, svg foreignObject").forEach((el) => el.remove());

    repairChatAvatars(doc);

    doc.body.querySelectorAll(".is-editing").forEach((el) => el.classList.remove("is-editing"));
    doc.body.querySelectorAll(".user-message-content, .message-meta").forEach((el) => {
      el.style.removeProperty("display");
    });

    doc.body.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = typeof attr.value === "string" ? attr.value.trim().toLowerCase() : "";
        if (name.startsWith("on") || val.startsWith("javascript:") || val.startsWith("data:text/html")) {
          el.removeAttribute(attr.name);
        }
      });
    });

    return doc.body.innerHTML;
  } catch (error) {
    console.warn("HTML sanitization failed:", error);
    return "";
  }
}

/* ============================================================
   CHAT STREAM & MESSAGES
   ============================================================ */

function removeLoadingMessages() {
  if (!chat) return;
  chat.querySelectorAll(".loading-message, .typing-indicator, .typing-indicator-row").forEach((el) => el.remove());
}

function hideUserTyping() {
  if (userTypingRow && userTypingRow.isConnected) {
    userTypingRow.remove();
  }
}

function restoreChatWelcomeState() {
  if (!chat) return;
  if (chat.querySelector(".message-row, .welcome-state")) return;
  chat.innerHTML = WELCOME_HERO_HTML;
}

function addUserMessage(text, skipSave = false) {
  if (!chat) return null;
  const cleanText = String(text).trim();
  if (!cleanText) return null;

  chat.querySelectorAll(".welcome-state").forEach((el) => el.remove());

  const row = document.createElement("div");
  row.className = "message-row user-row";
  row.dataset.question = cleanText;

  row.innerHTML = `
    <div class="bubble user-bubble">
      <div class="user-message-content">${escapeHtml(cleanText).replace(/\n/g, "<br>")}</div>
      <div class="message-meta timestamp"><span>${escapeHtml(getCurrentTime())}</span></div>
      <div class="reaction-actions user-reaction-actions">
        <button class="user-edit-btn" title="Edit question" aria-label="Edit question" type="button">${ICONS.pencil}</button>
        <button class="copy-btn user-copy-btn" title="Copy question" aria-label="Copy question" type="button">${ICONS.copy}</button>
      </div>
    </div>`;

  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;
  if (!skipSave) saveChatData();
  return row;
}

function getSourceBadgeHtml(source) {
  const badges = {
    web_grounded_ai: '<span class="source-badge badge-web" title="Grounded with Real-Time Web Search &amp; GPT-OSS 120B">Web-Grounded</span>',
    offline_core: '<span class="source-badge badge-offline" title="Served from native C++ in-memory knowledge">Offline Core</span>',
    rag_ai: '<span class="source-badge badge-rag" title="Verified with Campus FAQs">Campus FAQs + AI</span>',
    rag_document: '<span class="source-badge badge-groq" title="Analyzed from Uploaded Document">Document AI</span>',
    groq_vision: '<span class="source-badge badge-groq" title="Multimodal Vision AI Analysis">Vision AI</span>',
    knowledge_file: '<span class="source-badge badge-offline">Campus FAQs</span>',
    keyword_rule: '<span class="source-badge">Instant Answer</span>',
    groq_ai: '<span class="source-badge badge-groq">Groq AI</span>',
  };
  return badges[source] || "";
}

function buildSourcePillsHtml(source, retrievedSources = [], webSources = []) {
  if (source === "rag_ai" && Array.isArray(retrievedSources) && retrievedSources.length > 0) {
    const topics = retrievedSources
      .map((s) => escapeHtml(String(s?.question || s?.topic || "").trim()))
      .filter(Boolean)
      .slice(0, 2);
    if (topics.length > 0) {
      return `<div class="rag-sources-info"><strong>Matched Topics:</strong> ${topics.join(" &bull; ")}</div>`;
    }
  }
  if (source === "web_grounded_ai" && Array.isArray(webSources) && webSources.length > 0) {
    const pills = webSources
      .slice(0, 3)
      .map((w) => {
        const href = escapeHtml(safeExternalUrl(w?.url));
        const title = escapeHtml(w?.title || "Source");
        const snippet = escapeHtml(w?.snippet || "");
        return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="web-source-pill" title="${snippet}">${title}</a>`;
      })
      .join(" ");
    return `<div class="web-sources-info"><strong>Sources:</strong> ${pills}</div>`;
  }
  return "";
}

function addAssistantMessage(text, question = "", entryId = "", source = "", retrievedSources = [], webSources = [], skipSave = false) {
  if (!chat) return null;
  const cleanText = String(text).trim();
  if (!cleanText) return null;

  const row = document.createElement("div");
  row.className = "message-row assistant-row";
  if (entryId) row.dataset.entryId = entryId;
  if (question) row.dataset.question = question;

  const sourceBadge = getSourceBadgeHtml(source);
  const citationHtml = buildSourcePillsHtml(source, retrievedSources, webSources);

  row.innerHTML = `
    <div class="assistant-avatar" aria-hidden="true">${ICONS.bot}</div>
    <div class="bubble assistant-bubble">
      <div class="assistant-content">${formatAssistantText(cleanText)}</div>
      ${citationHtml}
      <div class="reaction-actions">
        <button class="copy-btn" type="button" title="Copy answer" aria-label="Copy answer">${ICONS.copy}</button>
        ${entryId && question ? `<button class="chatbot-refresh-btn" type="button" title="Refresh response" aria-label="Refresh response">${ICONS.refresh}</button>` : ""}
      </div>
      <div class="message-meta timestamp">${sourceBadge}<span>${escapeHtml(getCurrentTime())}</span></div>
    </div>`;

  const wasNearBottom = chat.scrollHeight - chat.scrollTop - chat.clientHeight < 150;
  chat.appendChild(row);

  if (typeof hljs !== "undefined") {
    row.querySelectorAll("pre code").forEach((block) => hljs.highlightElement(block));
  }

  if (wasNearBottom) {
    chat.scrollTop = Math.max(0, row.offsetTop - 24);
  }

  if (!skipSave) saveChatData();
  return row;
}

function addErrorMessage(errorMsg) {
  if (!chat) return null;
  const msg = errorMsg || "Sorry, I couldn't connect to the AI server. Please try again.";

  chat.querySelectorAll(".connection-error-message").forEach((el) => el.remove());
  removeLoadingMessages();

  const row = document.createElement("div");
  row.className = "message-row assistant-row connection-error-message";
  row.innerHTML = `
    <div class="assistant-avatar" aria-hidden="true">${ICONS.bot}</div>
    <div class="bubble assistant-bubble">
      <div class="assistant-content">
        <strong>Error</strong><br>
        ${escapeHtml(msg)}
      </div>
      <div class="message-meta timestamp"><span>${escapeHtml(getCurrentTime())}</span></div>
    </div>`;

  const wasNearBottom = chat.scrollHeight - chat.scrollTop - chat.clientHeight < 150;
  chat.appendChild(row);
  if (wasNearBottom) chat.scrollTop = Math.max(0, row.offsetTop - 24);
  saveChatData();
  return row;
}

function addLoadingMessage() {
  if (!chat) return null;
  removeLoadingMessages();

  const row = document.createElement("div");
  row.className = "message-row assistant-row loading-message";
  row.innerHTML = `
    <div class="assistant-avatar" aria-hidden="true">${ICONS.bot}</div>
    <div class="bubble assistant-bubble">
      <span class="typing-indicator-text">Generating response...</span>
    </div>`;

  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;
  return row;
}

/* ============================================================
   CHAT STORAGE & HISTORY
   ============================================================ */

function saveChatData() {
  if (!chat) return;
  setStorageItem("chatData", chat.innerHTML);
  if (chat.querySelector(".user-bubble")) {
    updateHistory();
  }
}

function generateChatTitle(text) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (!clean) return "New Conversation";
  const words = clean.split(" ");
  if (words.length <= 5) return clean;
  const shortened = words.slice(0, 5).join(" ").replace(/[\s,.;:!?-]+$/, "");
  return `${shortened}...`;
}

function readHistory() {
  try {
    const raw = getStorageItem("chatHistory");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === "object" && typeof item.message === "string")
      .map((item) => ({
        ...item,
        id: item.id || `legacy-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`,
      }))
      .slice(0, 20);
  } catch (error) {
    console.warn("History read failed:", error);
    return [];
  }
}

function createConversationId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `chat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function getCleanBubbleText(bubble) {
  if (!bubble) return "";
  const clone = bubble.cloneNode(true);
  clone
    .querySelectorAll(".message-meta, .reaction-actions, .user-reaction-actions, .user-edit-container, button, time")
    .forEach((el) => el.remove());
  return clone.textContent.replace(/\s+/g, " ").trim();
}

function updateHistory() {
  if (!chat) return;
  const bubbles = chat.querySelectorAll(".user-bubble");
  if (!bubbles.length) {
    renderHistory();
    return;
  }

  const firstMessage = getCleanBubbleText(bubbles[0]);
  const latestMessage = getCleanBubbleText(bubbles[bubbles.length - 1]);
  if (!firstMessage) {
    renderHistory();
    return;
  }

  let history = readHistory();
  if (!activeConversationId) {
    activeConversationId = createConversationId();
  }
  setStorageItem("activeConversationId", activeConversationId);

  const firstAssistant = chat.querySelector(".assistant-content");
  const assistantPreview = firstAssistant ? stripMarkdownToSnippet(firstAssistant.textContent || "").slice(0, 180) : "";

  const record = {
    id: activeConversationId,
    title: generateChatTitle(firstMessage),
    message: firstMessage,
    preview: assistantPreview || latestMessage || firstMessage,
    assistantPreview,
    date: getCurrentDateTime(),
    html: chat.innerHTML,
  };

  const existingIndex = history.findIndex((item) => item && item.id === activeConversationId);
  if (existingIndex === -1) {
    history.unshift(record);
  } else {
    history[existingIndex] = { ...history[existingIndex], ...record };
    const [updated] = history.splice(existingIndex, 1);
    history.unshift(updated);
  }

  setStorageItem("chatHistory", JSON.stringify(history.slice(0, 20)));
  renderHistory();
}

function loadChatData() {
  if (!chat) return;

  const history = readHistory();
  const isHistoryEmpty = history.length === 0 && backendHistorySessions.length === 0;
  if (isHistoryEmpty) {
    chat.innerHTML = "";
    restoreChatWelcomeState();
    removeStorageItem("chatData");
    activeConversationId = null;
    removeStorageItem("activeConversationId");
    return;
  }

  const saved = getStorageItem("chatData");
  if (saved) {
    chat.innerHTML = sanitizeStoredHtml(saved);
    if (!chat.querySelector(".message-row")) {
      chat.innerHTML = "";
      restoreChatWelcomeState();
      removeStorageItem("chatData");
    }
  }

  repairChatAvatars(chat);

  const storedConversationId = getStorageItem("activeConversationId");
  if (storedConversationId) {
    const exists =
      history.some((item) => String(item.id) === String(storedConversationId)) ||
      backendHistorySessions.some((item) => String(item.id) === String(storedConversationId));
    if (exists) {
      activeConversationId = storedConversationId;
    } else {
      chat.innerHTML = "";
      restoreChatWelcomeState();
      removeStorageItem("chatData");
      activeConversationId = null;
      removeStorageItem("activeConversationId");
    }
  }
}

function mergedHistoryItems() {
  const local = readHistory();
  const map = new Map();
  local.forEach((item) => map.set(String(item.id), { ...item, _backend: false }));

  backendHistorySessions.forEach((session) => {
    const id = String(session.id || "");
    if (!id) return;
    const existing = map.get(id);
    if (existing) {
      existing.backendSession = session;
      return;
    }
    const first = Array.isArray(session.messages) && session.messages[0] ? session.messages[0] : {};
    map.set(id, {
      id,
      title: session.title || first.question || "Conversation",
      message: first.question || "Conversation",
      preview: first.question || "Conversation",
      date: session.date || first.date || "",
      html: "",
      _backend: true,
      backendSession: session,
    });
  });

  return Array.from(map.values()).sort((a, b) => {
    const ta = parseHistoryTimestamp(a.date);
    const tb = parseHistoryTimestamp(b.date);
    if (tb !== ta) return tb - ta;
    return String(b.date || "").localeCompare(String(a.date || ""));
  });
}

function historyDateGroup(dateText) {
  const now = new Date();
  const today = now.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });
  const parsed = String(dateText || "");
  const m = parsed.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/);
  if (!m) return "Previous Conversations";
  const d = new Date(`${m[1]} ${m[2]} ${m[3]} 12:00:00`);
  const dateKey = d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });
  if (dateKey === today) return "Today";
  const y = new Date(now.getTime() - 86400000);
  if (dateKey === y.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })) return "Yesterday";
  return "Previous Conversations";
}

async function loadBackendHistory() {
  try {
    const response = await fetch("/api/history", { headers: { Accept: "application/json" } });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data?.error || "Could not load backend history.");
    backendHistorySessions = Array.isArray(data.sessions) ? data.sessions : [];
    renderHistory();
  } catch (error) {
    console.warn("Backend history could not be loaded:", error);
  }
}

function clearPreviewPane() {
  const emptyEl = document.getElementById("historyPreviewEmpty");
  const contentEl = document.getElementById("historyPreviewContent");
  if (emptyEl) emptyEl.style.display = "flex";
  if (contentEl) contentEl.style.display = "none";

  const titleTarget = document.getElementById("historyPreviewTitle");
  const dateTarget = document.getElementById("historyPreviewDate");
  if (titleTarget) titleTarget.textContent = "";
  if (dateTarget) dateTarget.textContent = "";

  const bubblesTarget = document.getElementById("historyPreviewBubbles");
  if (bubblesTarget) bubblesTarget.innerHTML = "";

  const loadBtn = document.getElementById("historyPreviewLoadBtn");
  if (loadBtn) delete loadBtn.dataset.historyId;
}

function renderSidebarRecents() {
  const recentsList = document.getElementById("sidebarRecentsList");
  if (!recentsList) return;

  const history = mergedHistoryItems();
  if (!history.length) {
    recentsList.innerHTML = `<div class="sidebar-no-chats">No chats yet</div>`;
    return;
  }

  recentsList.innerHTML = history
    .slice(0, 8)
    .map((item) => {
      const id = String(item.id || "");
      const title = item.title || item.question || "Conversation";
      const isActive = String(id) === String(activeConversationId);
      return `
        <button type="button" class="sidebar-recent-item ${isActive ? "active" : ""}" data-history-id="${escapeHtml(id)}" title="${escapeHtml(title)}">
          <span class="sidebar-recent-item-title">${escapeHtml(title)}</span>
        </button>`;
    })
    .join("");
}

function renderHistory() {
  if (!historyList) return;

  const history = mergedHistoryItems();
  const exportBtn = document.getElementById("exportHistoryButtonUI");
  const layoutGrid = document.getElementById("historyLayoutGrid");
  const zeroState = document.getElementById("historyEmptyState");

  if (!history.length) {
    historyList.innerHTML = "";
    if (layoutGrid) layoutGrid.hidden = true;
    if (zeroState) zeroState.hidden = false;
    if (clearHistoryButton) clearHistoryButton.disabled = true;
    if (exportBtn) exportBtn.disabled = true;
    renderSidebarRecents();
    return;
  }

  if (layoutGrid) layoutGrid.hidden = false;
  if (zeroState) zeroState.hidden = true;
  if (clearHistoryButton) clearHistoryButton.disabled = false;
  if (exportBtn) exportBtn.disabled = false;

  let lastGroup = "";
  historyList.innerHTML = history
    .map((item) => {
      const group = historyDateGroup(item.date);
      const groupHeading =
        group !== lastGroup ? `<div class="history-group-heading">${escapeHtml(group)}</div>` : "";
      lastGroup = group;

      const id = String(item.id || "");
      const title = item.title || "Conversation";
      const replySnippet = getAssistantReplySnippet(item);

      return `
        ${groupHeading}
        <div class="history-item" data-history-id="${escapeHtml(id)}">
          <button type="button" class="history-item-trigger" data-history-id="${escapeHtml(id)}" aria-label="Preview ${escapeHtml(title)}">
            <span class="history-item-icon" aria-hidden="true">${ICONS.message}</span>
            <div class="history-item-content">
              <strong>${escapeHtml(title)}</strong>
              ${replySnippet ? `<p>${escapeHtml(replySnippet)}</p>` : ""}
              <span class="history-item-date">${escapeHtml(formatDisplayDateTime(item.date))}</span>
            </div>
          </button>
          <button type="button" class="delete-history-btn history-item-delete" data-history-id="${escapeHtml(id)}" title="Delete conversation" aria-label="Delete ${escapeHtml(title)}">
            ${ICONS.trash}
          </button>
        </div>`;
    })
    .join("");

  filterHistoryItems();
  renderSidebarRecents();
}

function filterHistoryItems() {
  if (!historyList) return;
  const searchEl = document.getElementById("historySearchInput");
  const filter = (searchEl?.value || "").trim().toLowerCase();

  let visibleCount = 0;
  historyList.querySelectorAll(".history-item").forEach((item) => {
    const text = item.textContent.toLowerCase();
    const match = text.includes(filter);
    item.style.display = match ? "flex" : "none";
    if (match) visibleCount += 1;
  });

  historyList.querySelectorAll(".history-group-heading").forEach((heading) => {
    let hasVisible = false;
    let sibling = heading.nextElementSibling;
    while (sibling && !sibling.classList.contains("history-group-heading")) {
      if (sibling.classList.contains("history-item") && sibling.style.display !== "none") {
        hasVisible = true;
        break;
      }
      sibling = sibling.nextElementSibling;
    }
    heading.style.display = hasVisible ? "" : "none";
  });

  let noMatchEl = historyList.querySelector(".history-no-match");
  if (filter && visibleCount === 0 && historyList.querySelector(".history-item")) {
    if (!noMatchEl) {
      noMatchEl = document.createElement("div");
      noMatchEl.className = "history-no-match";
      noMatchEl.textContent = "No matching chats.";
      historyList.appendChild(noMatchEl);
    }
  } else if (noMatchEl) {
    noMatchEl.remove();
  }
}

function openPreviewFromHistory(id) {
  const item = mergedHistoryItems().find((h) => String(h.id) === String(id));
  if (!item) return;

  document.querySelectorAll("#historyList .history-item").forEach((el) => el.classList.remove("active-preview"));
  document.querySelectorAll(`.history-item[data-history-id="${CSS.escape(String(id))}"]`).forEach((el) => {
    el.classList.add("active-preview");
  });

  const emptyEl = document.getElementById("historyPreviewEmpty");
  const contentEl = document.getElementById("historyPreviewContent");
  if (emptyEl) emptyEl.style.display = "none";
  if (contentEl) contentEl.style.display = "flex";

  const titleTarget = document.getElementById("historyPreviewTitle");
  const dateTarget = document.getElementById("historyPreviewDate");
  const fullTitle = item.message || item.title || "Conversation";
  if (titleTarget) {
    titleTarget.textContent = fullTitle;
    titleTarget.title = fullTitle;
  }
  if (dateTarget) dateTarget.textContent = formatDisplayDateTime(item.date);

  const bubblesTarget = document.getElementById("historyPreviewBubbles");
  if (bubblesTarget) {
    if (item.html) {
      bubblesTarget.innerHTML = sanitizeStoredHtml(item.html);
    } else if (item.backendSession && Array.isArray(item.backendSession.messages)) {
      bubblesTarget.innerHTML = item.backendSession.messages
        .map((m) => `
          <div class="message-row user-row"><div class="bubble user-bubble">${escapeHtml(m.question)}</div></div>
          <div class="message-row assistant-row"><div class="assistant-avatar" aria-hidden="true">${ICONS.bot}</div><div class="bubble assistant-bubble"><div class="assistant-content">${formatAssistantText(m.answer)}</div></div></div>`)
        .join("");
    } else {
      bubblesTarget.innerHTML = "<p>No content available.</p>";
    }
    bubblesTarget.scrollTop = 0;
  }

  const loadBtn = document.getElementById("historyPreviewLoadBtn");
  if (loadBtn) loadBtn.dataset.historyId = id;
}

function openConversationFromHistory(id) {
  if (!chat || !id) return;
  const record = mergedHistoryItems().find((item) => String(item.id) === String(id));
  if (!record) return;

  if (activeRequestController) {
    activeRequestController.abort();
    activeRequestController = null;
  }
  requestInProgress = false;
  removeLoadingMessages();

  if (record._backend && record.backendSession) {
    activeConversationId = String(record.backendSession.id || record.id);
    setStorageItem("activeConversationId", activeConversationId);
    chat.innerHTML = "";
    const messages = Array.isArray(record.backendSession.messages) ? record.backendSession.messages : [];
    messages.forEach((m) => {
      addUserMessage(m.question || "", true);
      addAssistantMessage(m.answer || "", m.question || "", m.id || "", m.source || "", [], [], true);
    });
    setStorageItem("chatData", chat.innerHTML);
  } else {
    activeConversationId = String(record.id);
    setStorageItem("activeConversationId", activeConversationId);
    if (record.html && typeof record.html === "string") {
      chat.innerHTML = sanitizeStoredHtml(record.html);
      repairChatAvatars(chat);
    } else {
      chat.innerHTML = "";
      addUserMessage(record.question || record.message || "", true);
    }
    setStorageItem("chatData", chat.innerHTML);
  }

  if (newChatButton) {
    navigateToSection(newChatButton);
  }

  if (input) {
    input.value = "";
    input.disabled = false;
    input.focus();
  }
  updateSendButtonState();

  renderSidebarRecents();
}

async function deleteHistoryConversation(id) {
  if (!id) return;
  const strId = String(id);
  const prevHistory = readHistory();
  const history = prevHistory.filter((item) => item && String(item.id) !== strId);
  setStorageItem("chatHistory", JSON.stringify(history));

  const wasBackend = backendHistorySessions.some((s) => s && String(s.id) === strId);
  backendHistorySessions = backendHistorySessions.filter((s) => s && String(s.id) !== strId);

  const loadBtn = document.getElementById("historyPreviewLoadBtn");
  if (loadBtn && String(loadBtn.dataset.historyId) === strId) {
    clearPreviewPane();
  }

  if (wasBackend && adminUnlocked) {
    try {
      await fetch("/api/history/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAdminHeaders() },
        body: JSON.stringify({ conversation_id: strId }),
      });
    } catch (e) {
      console.warn("Backend delete conversation error:", e);
    }
  } else if (wasBackend && !adminUnlocked) {
    showToast("Cleared from this device. Saved server logs can be removed in the Faculty & Staff Portal.", "normal");
  }

  if (activeConversationId && String(activeConversationId) === strId) {
    startNewChat();
  }

  renderHistory();
}

async function executeClearAllHistory() {
  const adminToken = getAdminToken();
  if (adminToken) {
    try {
      const response = await fetch("/api/history/clear", {
        method: "POST",
        headers: { "X-Admin-Token": adminToken },
      });
      if (!response.ok) {
        showToast("Could not clear server history (admin session may have expired).", "error");
      }
    } catch (e) {
      console.warn("Backend clear history error:", e);
    }
  } else if (backendHistorySessions.length > 0) {
    showToast("Cleared from this device. Saved server logs can be removed in the Faculty & Staff Portal.", "normal");
  }

  removeStorageItem("chatHistory");
  backendHistorySessions = [];
  removeStorageItem("activeConversationId");
  removeStorageItem("chatData");

  clearPreviewPane();
  startNewChat();
  renderHistory();

  if (newChatButton) navigateToSection(newChatButton);
}

/* ============================================================
   CHAT REQUESTS & REFRESH
   ============================================================ */

async function generateResponse(message, options = {}) {
  hideUserTyping();
  const cleanMessage = String(message || "").trim();
  if (!cleanMessage || !chat) return false;

  const controller = new AbortController();
  activeRequestController = controller;
  let timedOut = false;

  removeLoadingMessages();
  const loading = addLoadingMessage();
  const timeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 65000);

  markApiConnecting();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        message: cleanMessage,
        conversation_id: activeConversationId || "",
        edited_entry_id: options.editedEntryId || "",
        mode: document.getElementById("engineModeSelect")?.value || "auto",
        history: collectConversationHistory(options.editedEntryId || ""),
      }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);
    if (!data) throw new Error("Server returned an invalid response.");
    if (!response.ok || data.ok !== true) {
      throw new Error(data.error || `Server error (${response.status}).`);
    }

    const answer =
      typeof data.answer === "string" && data.answer.trim()
        ? data.answer.trim()
        : "Sorry, I did not receive a valid answer.";

    if (loading?.isConnected) loading.remove();
    removeLoadingMessages();
    markApiOnline();

    if (data.conversation_id) {
      activeConversationId = String(data.conversation_id);
      setStorageItem("activeConversationId", activeConversationId);
    }

    addAssistantMessage(
      answer,
      cleanMessage,
      data.entry_id || "",
      data.source || "",
      data.retrieved_knowledge || [],
      data.web_sources || [],
    );

    return true;
  } catch (error) {
    if (error?.name === "AbortError" && !timedOut) {
      return false;
    }
    console.error("Chat API Error:", error);
    if (loading?.isConnected) loading.remove();
    removeLoadingMessages();
    markApiOffline();
    addErrorMessage(timedOut ? "Request timed out. Please try again." : error?.message);
    return false;
  } finally {
    window.clearTimeout(timeout);
    removeLoadingMessages();
    if (activeRequestController === controller) {
      activeRequestController = null;
    }
  }
}

async function refreshAnswer(row, button) {
  if (refreshRequestBusy || !row || !button) return;

  const entryId = String(row.dataset.entryId || "").trim();
  const question = String(row.dataset.question || "").trim();
  if (!entryId || !question) {
    showToast("This response cannot be refreshed because its saved question ID is missing.", "error");
    return;
  }

  refreshRequestBusy = true;
  button.disabled = true;
  const oldTitle = button.title || "Refresh response";
  button.title = "Refreshing...";

  try {
    const response = await fetch("/api/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ entry_id: entryId, message: question }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data || data.ok !== true) {
      throw new Error(data?.error || `Refresh failed (${response.status}).`);
    }

    const answer = String(data.answer || "").trim();
    if (!answer) throw new Error("Server returned an empty refreshed answer.");

    const answerContainer = row.querySelector(".assistant-bubble > .assistant-content");
    if (!answerContainer) throw new Error("Answer container missing.");

    answerContainer.innerHTML = formatAssistantText(answer);
    if (typeof hljs !== "undefined") {
      answerContainer.querySelectorAll("pre code").forEach((block) => hljs.highlightElement(block));
    }

    row.querySelector(".rag-sources-info")?.remove();
    row.querySelector(".web-sources-info")?.remove();

    const source = data.source || "groq_ai";
    const citationHtml = buildSourcePillsHtml(
      source,
      data.retrieved_knowledge || [],
      data.web_sources || [],
    );
    if (citationHtml) {
      answerContainer.insertAdjacentHTML("afterend", citationHtml);
    }

    const metaContainer = row.querySelector(".message-meta.timestamp");
    if (metaContainer) {
      metaContainer.innerHTML = `${getSourceBadgeHtml(source)}<span>${escapeHtml(getCurrentTime())}</span>`;
    }

    saveChatData();
    button.title = "Updated";
    window.setTimeout(() => {
      if (button.isConnected) button.title = oldTitle;
    }, 1200);
  } catch (error) {
    console.error("Refresh response error:", error);
    button.title = oldTitle;
    showToast(error?.message || "Could not refresh the AI response.", "error");
  } finally {
    refreshRequestBusy = false;
    button.disabled = false;
  }
}

/* ============================================================
   FILE ATTACHMENT & ANALYSIS
   ============================================================ */

function initFileAttachment() {
  const fileInput = document.getElementById("chatbotFileInput");
  const attachButton = document.getElementById("hardcodedAttachBtn");
  const filePill = document.getElementById("hardcodedFilePill");
  if (!fileInput || !attachButton || !filePill || !form || !input) return;

  const SUPPORTED_EXTENSIONS = new Set([".txt", ".docx", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"]);

  const getExtension = (name) => {
    const val = String(name || "").toLowerCase();
    const dot = val.lastIndexOf(".");
    return dot === -1 ? "" : val.slice(dot);
  };

  const getFileTypeLabel = (file) => {
    const ext = getExtension(file?.name);
    if (ext === ".docx") return "DOCX";
    if (ext === ".txt") return "TXT";
    if (ext === ".png") return "PNG";
    if (ext === ".jpg" || ext === ".jpeg") return "JPG";
    if (ext === ".webp") return "WEBP";
    if (ext === ".gif") return "GIF";
    if (ext === ".bmp") return "BMP";
    return "FILE";
  };

  const clearFile = () => {
    selectedFile = null;
    fileInput.value = "";
    filePill.classList.remove("visible");
    filePill.querySelector(".chatbot-file-name").textContent = "";
    updateSendButtonState();
  };

  const setFile = (file) => {
    selectedFile = file || null;
    if (!selectedFile) {
      clearFile();
      return;
    }
    filePill.querySelector(".chatbot-file-type").textContent = getFileTypeLabel(selectedFile);
    filePill.querySelector(".chatbot-file-name").textContent = `${selectedFile.name} (${Math.max(1, Math.round(selectedFile.size / 1024))} KB)`;
    filePill.classList.add("visible");
    updateSendButtonState();
  };

  attachButton.addEventListener("click", () => fileInput.click());
  filePill.querySelector(".chatbot-file-remove")?.addEventListener("click", clearFile);

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0] || null;
    if (!file) return;
    const ext = getExtension(file.name);
    if (!SUPPORTED_EXTENSIONS.has(ext)) {
      clearFile();
      showToast("Unsupported file. Use TXT, DOCX, PNG, JPG, JPEG, WEBP, GIF, or BMP.", "error");
      return;
    }
    if (file.size <= 0) {
      clearFile();
      showToast("The selected file is empty.", "error");
      return;
    }
    if (file.size > maxUploadBytes) {
      clearFile();
      showToast(`File is too large. Maximum allowed size is ${formatUploadLimitLabel(maxUploadBytes)}.`, "error");
      return;
    }
    setFile(file);
  });

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const val = String(reader.result || "");
        const comma = val.indexOf(",");
        resolve(comma === -1 ? val : val.slice(comma + 1));
      };
      reader.onerror = () => reject(new Error("The browser could not read this file."));
      reader.readAsDataURL(file);
    });

  const addFileUserMessage = (file, instruction) => {
    const text = instruction
      ? `[File: ${file.name}] ${instruction}`
      : `[File: ${file.name}] Read and analyze this file.`;
    const row = addUserMessage(text, true);
    if (row) {
      row.dataset.hasFileAttachment = "true";
      row.querySelector(".user-edit-btn")?.remove();
      if (file.type?.startsWith("image/")) {
        const bubble = row.querySelector(".user-bubble");
        if (bubble) {
          const img = document.createElement("img");
          img.src = URL.createObjectURL(file);
          img.className = "user-image-preview";
          img.style.maxWidth = "100%";
          img.style.maxHeight = "250px";
          img.style.borderRadius = "8px";
          img.style.marginTop = "8px";
          img.style.display = "block";
          img.style.objectFit = "contain";
          img.alt = file.name;
          const meta = bubble.querySelector(".message-meta");
          if (meta) bubble.insertBefore(img, meta);
          else bubble.appendChild(img);
        }
      }
      saveChatData();
    }
    return row;
  };

  form.addEventListener(
    "submit",
    async (event) => {
      if (!selectedFile || fileRequestBusy || requestInProgress) return;
      event.preventDefault();
      event.stopImmediatePropagation();

      const file = selectedFile;
      const instruction = input.value.trim();
      fileRequestBusy = true;
      requestInProgress = true;
      const sendButton = form.querySelector('button[type="submit"]');

      try {
        hideUserTyping();
        addFileUserMessage(file, instruction);
        input.value = "";
        input.disabled = true;
        if (sendButton) sendButton.disabled = true;
        addLoadingMessage();
        markApiConnecting();

        const base64Data = await fileToBase64(file);
        const response = await fetch("/api/file-read", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            filename: file.name,
            mime_type: file.type || "",
            data_base64: base64Data,
            message: instruction,
            conversation_id: activeConversationId || "",
          }),
        });
        const data = await response.json().catch(() => null);
        if (response.status === 413) {
          throw new Error(`File is too large for the cloud deployment (maximum ${formatUploadLimitLabel(maxUploadBytes)}).`);
        }
        if (!response.ok || !data || data.ok !== true) {
          throw new Error(data?.error || `File processing failed (${response.status}).`);
        }

        removeLoadingMessages();
        markApiOnline();

        if (data.conversation_id) {
          activeConversationId = String(data.conversation_id);
          setStorageItem("activeConversationId", activeConversationId);
        }

        const storedQ = instruction || `Read and analyze the attached file: ${file.name}`;
        const answerRow = addAssistantMessage(
          data.answer,
          `${storedQ}\n[Attached file: ${file.name}]`,
          data.entry_id || "",
          data.source || "",
          [],
          [],
          true,
        );

        if (answerRow) {
          const bubble = answerRow.querySelector(".assistant-bubble");
          const meta = bubble?.querySelector(":scope > .message-meta");
          if (bubble) {
            const status = document.createElement("div");
            status.className = "chatbot-file-status";
            status.textContent = data.extracted_text_truncated
              ? "File read successfully (shortened internally due to length)."
              : "File read successfully.";
            if (meta) bubble.insertBefore(status, meta);
            else bubble.appendChild(status);
          }
        }

        clearFile();
        saveChatData();
      } catch (error) {
        console.error("File analysis error:", error);
        removeLoadingMessages();
        markApiOffline();
        addErrorMessage(error?.message);
        showToast(error?.message || "Could not read the selected file.", "error");
      } finally {
        fileRequestBusy = false;
        requestInProgress = false;
        input.disabled = false;
        updateSendButtonState();
        input.focus();
      }
    },
    true,
  );
}

/* ============================================================
   NAVIGATION & NEW CHAT
   ============================================================ */

function navigateToSection(item) {
  const target = item?.dataset?.section;
  if (!target) return;
  const section = document.getElementById(target);
  if (!section) return;

  navItems.forEach((nav) => nav.classList.remove("active"));
  item.classList.add("active");

  sections.forEach((sec) => sec.classList.remove("active-section"));
  section.classList.add("active-section");

  if (target === "history-section") renderHistory();
  if (target === "chat-section" && input && !input.disabled) input.focus();
}

function startNewChat() {
  if (!chat) return;
  if (activeRequestController) {
    activeRequestController.abort();
    activeRequestController = null;
  }
  requestInProgress = false;
  removeLoadingMessages();
  markApiChecking();

  activeConversationId = null;
  removeStorageItem("activeConversationId");
  clearPreviewPane();

  chat.innerHTML = WELCOME_HERO_HTML;
  removeStorageItem("chatData");

  if (input) {
    input.value = "";
    input.disabled = false;
    input.focus();
  }
  updateSendButtonState();

  renderSidebarRecents();
}

navItems.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    if (item.dataset.section === "chat-section") {
      const hasUserMessages =
        chat && chat.querySelectorAll(".message-row.user-row:not(.typing-indicator-row)").length > 0;
      const isHistoryEmpty = readHistory().length === 0 && backendHistorySessions.length === 0;
      navigateToSection(item);

      if (hasUserMessages && isHistoryEmpty) {
        startNewChat();
      } else if (hasUserMessages) {
        createConfirmDialog({
          title: "Start a new chat?",
          description: "This will clear the active chat view. Saved threads remain in Conversation History.",
          confirmLabel: "New Chat",
          onConfirm: startNewChat,
        });
      }
    } else {
      navigateToSection(item);
    }
  });
});

/* ============================================================
   EXPORT CONVERSATION HISTORY
   ============================================================ */

function generateAndDownloadExport(selectedHistory) {
  let txtContent = "CHATBOT CONVERSATION HISTORY\n========================================\n\n";

  selectedHistory.forEach((conv, index) => {
    txtContent += `Conversation ${index + 1}\n`;
    txtContent += `Date: ${conv.date || "Unknown Date"}\n----------------------------------------\n\n`;

    const messages = [];
    if (conv._backend && conv.backendSession && Array.isArray(conv.backendSession.messages)) {
      conv.backendSession.messages.forEach((m) => {
        messages.push({ role: "USER", text: m.question || "" });
        messages.push({ role: "BOT", text: m.answer || "" });
      });
    } else if (conv.html) {
      const doc = new DOMParser().parseFromString(sanitizeStoredHtml(conv.html), "text/html");
      doc.querySelectorAll(".message-row").forEach((row) => {
        if (row.classList.contains("welcome-state") || row.classList.contains("loading-message")) return;
        const isUser = row.classList.contains("user-row");
        const bubble = row.querySelector(".bubble");
        if (!bubble) return;
        const clone = bubble.cloneNode(true);
        clone.querySelectorAll(".message-meta, .reaction-actions, .user-reaction-actions, button").forEach((el) => el.remove());
        clone.querySelectorAll("br").forEach((el) => el.replaceWith(document.createTextNode("\n")));
        const text = clone.textContent.trim();
        if (text) messages.push({ role: isUser ? "USER" : "BOT", text });
      });
    }

    messages.forEach((m) => {
      txtContent += `${m.role}:\n${m.text}\n\n`;
    });
    txtContent += "========================================\n\n";
  });

  const blob = new Blob([txtContent], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Chatbot_History_${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function confirmExportHistoryUI() {
  const history = mergedHistoryItems();
  if (!history.length) {
    showToast("No conversation history is available to export.", "normal");
    return;
  }

  const dialog = document.createElement("dialog");
  dialog.className = "apple-dialog";
  dialog.setAttribute("closedby", "any");
  dialog.setAttribute("aria-labelledby", "exportDialogTitle");

  const listHtml = history
    .map((item, idx) => `
      <label class="export-checklist-item">
        <input type="checkbox" class="export-checkbox" value="${idx}" />
        <span>${escapeHtml(item.message || item.title || item.question || `Conversation ${idx + 1}`)}</span>
      </label>`)
    .join("");

  dialog.innerHTML = `
    <div class="apple-dialog-surface">
      <div class="export-dialog-header">
        <div class="export-dialog-header-copy">
          <h1 id="exportDialogTitle" class="dialog-title">Export Conversation History</h1>
          <p class="export-dialog-subtitle">Choose the chats you want to download as a text file.</p>
        </div>
        <button type="button" class="kb-modal-close-btn export-dialog-close" data-dialog-action="cancel" aria-label="Close dialog">&times;</button>
      </div>
      <div class="export-toolbar">
        <button type="button" class="export-select-link" id="exportSelectAllBtn">Select all</button>
        <span class="export-selected-count" id="exportSelectedCount">0 selected</span>
      </div>
      <div class="export-checklist">${listHtml}</div>
      <div class="export-dialog-footer">
        <button type="button" class="btn-secondary" data-dialog-action="cancel">Cancel</button>
        <button type="button" class="btn-primary" id="exportConfirmBtn" disabled>Export (.txt)</button>
      </div>
    </div>`;

  attachLightDismissFallback(dialog);

  const selectAllBtn = dialog.querySelector("#exportSelectAllBtn");
  const selectedCountEl = dialog.querySelector("#exportSelectedCount");
  const confirmBtn = dialog.querySelector("#exportConfirmBtn");
  const checkboxes = [...dialog.querySelectorAll(".export-checkbox")];

  const syncExportState = () => {
    const selectedCount = checkboxes.filter((cb) => cb.checked).length;
    if (selectedCountEl) selectedCountEl.textContent = `${selectedCount} selected`;
    if (confirmBtn) confirmBtn.disabled = selectedCount === 0;
    if (selectAllBtn) {
      selectAllBtn.textContent = selectedCount === checkboxes.length && checkboxes.length > 0
        ? "Deselect all"
        : "Select all";
    }
  };

  checkboxes.forEach((cb) => cb.addEventListener("change", syncExportState));

  selectAllBtn.addEventListener("click", () => {
    const shouldSelectAll = checkboxes.some((cb) => !cb.checked);
    checkboxes.forEach((cb) => {
      cb.checked = shouldSelectAll;
    });
    syncExportState();
  });

  dialog.querySelectorAll('[data-dialog-action="cancel"]').forEach((btn) => {
    btn.addEventListener("click", () => dialog.close());
  });

  confirmBtn.addEventListener("click", () => {
    const selected = checkboxes
      .filter((cb) => cb.checked)
      .map((cb) => history[Number.parseInt(cb.value, 10)])
      .filter(Boolean);
    if (!selected.length) return;
    generateAndDownloadExport(selected);
    dialog.close();
  });

  dialog.addEventListener("close", () => dialog.remove());
  document.body.appendChild(dialog);
  dialog.showModal();
}

/* ============================================================
   KNOWLEDGE BASE & ADMIN MODULE
   ============================================================ */

function getAdminToken() {
  try {
    return sessionStorage.getItem("chatbotAdminToken") || "";
  } catch (_) {
    return "";
  }
}

function setAdminToken(token) {
  try {
    if (token) sessionStorage.setItem("chatbotAdminToken", token);
    else sessionStorage.removeItem("chatbotAdminToken");
  } catch (_) {}
}

function getAdminHeaders() {
  const token = getAdminToken();
  return token ? { "X-Admin-Token": token } : {};
}

function applyAdminState() {
  const unlocked = adminUnlocked === true;
  const adminControls = document.getElementById("adminActionControls");
  if (adminControls) adminControls.hidden = !unlocked;

  const thActions = document.getElementById("thActions");
  if (thActions) thActions.hidden = !unlocked;

  const knowledgeSaveButton = document.getElementById("knowledgeSaveButton");
  if (knowledgeSaveButton) knowledgeSaveButton.disabled = !unlocked;

  const adminLoginButton = document.getElementById("adminLoginButton");
  const adminPassword = document.getElementById("adminPassword");
  if (adminLoginButton) adminLoginButton.hidden = unlocked;
  if (adminPassword) adminPassword.disabled = unlocked;

  const openAdminModalBtn = document.getElementById("openAdminModalBtn");
  if (openAdminModalBtn) {
    openAdminModalBtn.classList.toggle("is-unlocked", unlocked);
    const labelSpan = openAdminModalBtn.querySelector("span");
    if (labelSpan) {
      labelSpan.textContent = unlocked ? "Staff Portal \u00B7 Unlocked" : "Faculty & Staff Portal";
    }
    openAdminModalBtn.title = unlocked
      ? "Staff Portal unlocked — click to manage Campus FAQs"
      : "Faculty & Staff Portal (Ctrl+Shift+A)";
  }

  const mobileAdminBtn = document.getElementById("mobileAdminModalBtn");
  if (mobileAdminBtn) {
    mobileAdminBtn.classList.toggle("is-unlocked", unlocked);
    const mSpan = mobileAdminBtn.querySelector("span");
    if (mSpan) mSpan.textContent = unlocked ? "Portal · Unlocked" : "Staff Portal";
  }

  renderPaginatedKnowledge();
}

const KB_CATEGORY_LABELS = {
  all: "All",
  college: "College & Admissions",
  courses: "Courses & Fees",
  coding: "Coding & Study",
  about: "About Assistant",
};

const KB_CATEGORY_PRIORITY = {
  college: 0,
  courses: 1,
  coding: 2,
  about: 3,
};

function classifyFaqEntry(item) {
  const q = String(item?.question || "").toLowerCase().trim();
  const a = String(item?.answer || "").toLowerCase();
  const txt = `${q} ${a}`;

  if (
    /^(what is your name|who are you|what can you do|how does this chatbot work|what is a chatbot|how do chatbots work|why are chatbots useful|where are chatbots used|are you a robot|are you human|what are your features|who created you|who made you|who built you|what is chatbot|types of chatbot|examples of chatbot)/.test(q) ||
    (q.includes("chatbot") && !/(creative techno|\bctc\b|utkal|angul)/.test(txt))
  ) {
    return "about";
  }

  if (
    /\b(bca|bba|mca|mba|bsc|b\.sc|course|courses|fee|fees|tuition|syllabus|semester|semesters|eligibility|degree|duration|seat|seats|programme|program|curriculum|value added)\b/.test(q) &&
    !/c\+\+|python|\bjava\b|javascript|html|css|\bsql\b|dbms|\bloop\b|\barray\b|pointer|recursion/.test(q)
  ) {
    return "courses";
  }

  if (
    /(creative techno|\bctc\b|college|campus|admission|angul|timing|office hour|contact|helpline|whatsapp|hostel|warden|placement|recruiter|scholarship|exam|university|utkal|faculty|principal|chairman|director|transport|bus|canteen|saradhapur|baluakata|aicte)/.test(q) ||
    /(creative techno|saradhapur|baluakata|utkal university)/.test(txt)
  ) {
    return "college";
  }

  return "coding";
}

function formatFaqQuestion(raw) {
  let text = String(raw || "").replace(/\s+/g, " ").trim().toLowerCase();
  if (!text) return "";

  const replacements = [
    [/\bc\+\+/gi, "C++"],
    [/\bhtml\b/gi, "HTML"],
    [/\bcss\b/gi, "CSS"],
    [/\bjavascript\b/gi, "JavaScript"],
    [/\bpython\b/gi, "Python"],
    [/\bjava\b/gi, "Java"],
    [/\bctc\b/gi, "CTC"],
    [/\bbca\b/gi, "BCA"],
    [/\bbba\b/gi, "BBA"],
    [/\bmca\b/gi, "MCA"],
    [/\bmba\b/gi, "MBA"],
    [/\bbput\b/gi, "BPUT"],
    [/\bb\.?\s?sc\.?(?=\s|$|[),?])/gi, "B.Sc."],
    [/\bai\b/gi, "AI"],
    [/\bapis\b/gi, "APIs"],
    [/\bapi\b/gi, "API"],
    [/\bsql\b/gi, "SQL"],
    [/\bdbms\b/gi, "DBMS"],
    [/\bhttp\b/gi, "HTTP"],
    [/\bhttps\b/gi, "HTTPS"],
    [/\bjson\b/gi, "JSON"],
    [/\bpdf\b/gi, "PDF"],
    [/\btxt\b/gi, "TXT"],
    [/\bdocx\b/gi, "DOCX"],
    [/\bos\b/gi, "OS"],
    [/\bcpu\b/gi, "CPU"],
    [/\bram\b/gi, "RAM"],
    [/\bui\b/gi, "UI"],
    [/\bux\b/gi, "UX"],
    [/\boop\b/gi, "OOP"],
    [/\bide\b/gi, "IDE"],
    [/\burl\b/gi, "URL"],
    [/\baicte\b/gi, "AICTE"],
    [/\bclc\b/gi, "CLC"],
    [/\bwhatsapp\b/gi, "WhatsApp"],
    [/\bwi-?fi\b/gi, "Wi-Fi"],
    [/\butkal\b/gi, "Utkal"],
    [/\bangul\b/gi, "Angul"],
    [/\bodisha\b/gi, "Odisha"],
    [/\bcreative techno college\b/gi, "Creative Techno College"],
    [/\btechnocrat club\b/gi, "Technocrat Club"],
    [/\bi\b/g, "I"],
  ];

  replacements.forEach(([pattern, replacement]) => {
    text = text.replace(pattern, replacement);
  });

  text = text.charAt(0).toUpperCase() + text.slice(1);

  if (
    /^(What|Who|How|Where|When|Why|Which|Is|Are|Can|Do|Does)\b/i.test(text) &&
    !/[?!]$/.test(text)
  ) {
    text = `${text.replace(/\.+$/, "")}?`;
  }

  return text;
}

function buildPaginationRange(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, 4, "...", total];
  }
  if (current === 4) {
    return [1, 2, 3, 4, 5, "...", total];
  }
  if (current >= total - 2) {
    return [1, "...", total - 3, total - 2, total - 1, total];
  }
  if (current === total - 3) {
    return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, "...", current - 1, current, current + 1, "...", total];
}

function renderPaginatedKnowledge() {
  const list = document.getElementById("knowledgeTableBody");
  const statusSummary = document.getElementById("knowledgeStatusMessage");
  const pageSummary = document.getElementById("kbPageSummary");
  const pageNumbersEl = document.getElementById("kbPageNumbers");
  const searchInput = document.getElementById("knowledgeSearch");
  if (!list) return;

  const query = (searchInput?.value || "").trim().toLowerCase();
  const categorized = knowledgeItems.map((item, index) => ({
    item,
    index,
    category: classifyFaqEntry(item),
  }));

  const counts = { all: categorized.length, college: 0, courses: 0, coding: 0, about: 0 };
  categorized.forEach(({ category }) => {
    counts[category] = (counts[category] || 0) + 1;
  });

  document.querySelectorAll("#kbCategoryPills .kb-filter-pill[data-kb-category]").forEach((btn) => {
    const cat = btn.dataset.kbCategory;
    const isActive = cat === kbActiveCategory;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
    btn.textContent = `${KB_CATEGORY_LABELS[cat] || cat} (${counts[cat] ?? 0})`;
  });

  const filtered = categorized
    .filter(({ item, category }) => {
      if (kbActiveCategory !== "all" && category !== kbActiveCategory) return false;
      if (!query) return true;
      return (
        String(item.question || "").toLowerCase().includes(query) ||
        String(item.answer || "").toLowerCase().includes(query) ||
        formatFaqQuestion(item.question).toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      const rankDiff = (KB_CATEGORY_PRIORITY[a.category] ?? 9) - (KB_CATEGORY_PRIORITY[b.category] ?? 9);
      if (rankDiff !== 0) return rankDiff;
      return a.index - b.index;
    });

  const filteredTotal = filtered.length;
  const totalPages = Math.max(1, Math.ceil(filteredTotal / KB_ITEMS_PER_PAGE));
  if (kbCurrentPage > totalPages) kbCurrentPage = totalPages;

  const prevBtn = document.getElementById("kbPagePrev");
  const nextBtn = document.getElementById("kbPageNext");
  if (prevBtn) prevBtn.disabled = kbCurrentPage <= 1 || filteredTotal === 0;
  if (nextBtn) nextBtn.disabled = kbCurrentPage >= totalPages || filteredTotal === 0;

  if (pageNumbersEl) {
    if (!filteredTotal) {
      pageNumbersEl.innerHTML = `<span class="kb-page-current" aria-current="page">1</span>`;
    } else {
      pageNumbersEl.innerHTML = buildPaginationRange(kbCurrentPage, totalPages)
        .map((entry) => {
          if (entry === "...") {
            return `<span class="kb-page-ellipsis" aria-hidden="true">&hellip;</span>`;
          }
          const isCurr = entry === kbCurrentPage;
          return `<button type="button" class="kb-page-btn ${isCurr ? "is-current" : ""}" data-kb-page="${entry}" aria-label="Page ${entry}" ${isCurr ? 'aria-current="page"' : ""}>${entry}</button>`;
        })
        .join("");
    }
  }

  const startIndex = filteredTotal ? (kbCurrentPage - 1) * KB_ITEMS_PER_PAGE : 0;
  const endIndex = filteredTotal ? Math.min(startIndex + KB_ITEMS_PER_PAGE, filteredTotal) : 0;

  if (statusSummary) {
    statusSummary.textContent = filteredTotal
      ? `Showing ${startIndex + 1}\u2013${endIndex} of ${filteredTotal}`
      : "Showing 0 of 0";
  }
  if (pageSummary) {
    pageSummary.textContent = `Page ${kbCurrentPage} of ${totalPages}`;
  }

  const unlocked = adminUnlocked === true;
  const colCount = unlocked ? 4 : 3;

  if (!filteredTotal) {
    list.innerHTML = `<tr><td colspan="${colCount}" class="kb-table-status-cell">No FAQs match your search or filter.<button type="button" class="kb-clear-filters-btn" id="kbClearFiltersBtn">Clear filters</button></td></tr>`;
    return;
  }

  const paginated = filtered.slice(startIndex, startIndex + KB_ITEMS_PER_PAGE);

  list.innerHTML = paginated
    .map(({ item, index }, localIdx) => {
      const displayNum = startIndex + localIdx + 1;
      const actionTd = unlocked
        ? `<td class="action-cell">
             <div class="kb-row-actions">
               <button class="knowledge-edit-btn" data-edit-index="${index}" title="Edit FAQ" aria-label="Edit FAQ ${displayNum}" type="button">${ICONS.pencil}</button>
               <button class="knowledge-delete-btn" data-delete-index="${index}" title="Delete FAQ" aria-label="Delete FAQ ${displayNum}" type="button">${ICONS.trash}</button>
             </div>
           </td>`
        : "";
      return `
        <tr>
          <td>${displayNum}</td>
          <td><strong>${escapeHtml(formatFaqQuestion(item.question))}</strong></td>
          <td>${escapeHtml(item.answer)}</td>
          ${actionTd}
        </tr>`;
    })
    .join("");
}

function initKnowledgeAndAdmin() {
  const knowledgeList = document.getElementById("knowledgeTableBody");
  const questionInput = document.getElementById("knowledgeQuestion");
  const answerInput = document.getElementById("knowledgeAnswer");
  const saveButton = document.getElementById("knowledgeSaveButton");
  const cancelButton = document.getElementById("knowledgeCancelButton");
  const closeIconBtn = document.getElementById("knowledgeCloseIconBtn");
  const formTitle = document.getElementById("knowledgeFormTitle");
  const messageBox = document.getElementById("knowledgeMessage");
  const statusSummary = document.getElementById("knowledgeStatusMessage");
  const knowledgeModal = document.getElementById("knowledgeModal");
  const addBtn = document.getElementById("addKnowledgeBtn");

  const adminAuthModal = document.getElementById("adminAuthModal");
  const adminPassword = document.getElementById("adminPassword");
  const adminLoginButton = document.getElementById("adminLoginButton");
  const adminLogoutButton = document.getElementById("adminLogoutButton");
  const adminMessage = document.getElementById("adminAuthMessage");
  const openAdminModalBtn = document.getElementById("openAdminModalBtn");
  const mobileAdminModalBtn = document.getElementById("mobileAdminModalBtn");
  const closeAdminAuthBtn = document.getElementById("closeAdminAuthBtn");

  attachLightDismissFallback(knowledgeModal);
  attachLightDismissFallback(adminAuthModal);

  const setModalMessage = (text, type = "") => {
    if (!messageBox) return;
    messageBox.textContent = text;
    messageBox.className = `knowledge-message ${type}`.trim();
    messageBox.hidden = !text;
  };

  const showAdminMessage = (text, type = "") => {
    if (!adminMessage) return;
    adminMessage.textContent = text;
    adminMessage.className = `knowledge-message ${type}`.trim();
    adminMessage.hidden = !text;
  };

  const resetKnowledgeForm = () => {
    editingQuestion = "";
    if (questionInput) questionInput.value = "";
    if (answerInput) answerInput.value = "";
    if (saveButton) saveButton.textContent = "Add FAQ";
    if (formTitle) formTitle.textContent = "Add FAQ";
    setModalMessage("");
  };

  const openKnowledgeDialog = () => {
    if (!adminUnlocked) {
      showToast("Admin access required. Unlock Faculty & Staff Portal first.", "error");
      return;
    }
    knowledgeModal?.showModal();
    questionInput?.focus();
  };

  const closeKnowledgeDialog = () => {
    knowledgeModal?.close();
    resetKnowledgeForm();
  };

  const apiRequest = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...getAdminHeaders(),
        ...(options.headers || {}),
      },
    });
    const data = await response.json().catch(() => null);
    if (!data) throw new Error("The server returned an invalid response.");
    if (!response.ok || !data.ok) throw new Error(data.error || `Request failed (${response.status}).`);
    return data;
  };

  const loadKnowledge = async () => {
    if (knowledgeList) {
      knowledgeList.innerHTML = `<tr><td colspan="3" class="kb-table-status-cell">Loading knowledge...</td></tr>`;
    }
    try {
      const response = await fetch("/api/knowledge", { headers: { Accept: "application/json" } });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data?.error || `Could not load FAQs (${response.status}).`);
      knowledgeItems = Array.isArray(data.items) ? data.items : [];
      renderPaginatedKnowledge();
    } catch (error) {
      const msg = error?.message || "Could not load knowledge.";
      if (knowledgeList) {
        knowledgeList.innerHTML = `<tr><td colspan="3" class="kb-table-status-cell error">${escapeHtml(msg)}</td></tr>`;
      }
      if (statusSummary) statusSummary.textContent = msg;
    }
  };

  addBtn?.addEventListener("click", () => {
    resetKnowledgeForm();
    openKnowledgeDialog();
  });
  cancelButton?.addEventListener("click", closeKnowledgeDialog);
  closeIconBtn?.addEventListener("click", closeKnowledgeDialog);
  knowledgeModal?.addEventListener("close", () => {
    knowledgeModal.returnValue = "";
    resetKnowledgeForm();
  });

  saveButton?.addEventListener("click", async () => {
    if (!adminUnlocked) {
      showToast("Admin access required.", "error");
      return;
    }
    const question = questionInput?.value.trim() || "";
    const answer = answerInput?.value.trim() || "";
    if (!question || !answer) {
      setModalMessage("Please enter both a question and an answer.", "error");
      return;
    }

    saveButton.disabled = true;
    try {
      if (editingQuestion) {
        await apiRequest("/api/knowledge/update", {
          method: "POST",
          body: JSON.stringify({ old_question: editingQuestion, question, answer }),
        });
        showToast("FAQ updated.", "success");
      } else {
        await apiRequest("/api/knowledge/add", {
          method: "POST",
          body: JSON.stringify({ question, answer }),
        });
        showToast("FAQ added.", "success");
      }
      closeKnowledgeDialog();
      await loadKnowledge();
    } catch (error) {
      setModalMessage(error?.message || "Could not save FAQ.", "error");
    } finally {
      saveButton.disabled = false;
    }
  });

  knowledgeList?.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-index]");
    if (editButton) {
      if (!adminUnlocked) {
        showToast("Admin access required.", "error");
        return;
      }
      const item = knowledgeItems[Number.parseInt(editButton.dataset.editIndex, 10)];
      if (!item) return;
      editingQuestion = item.question;
      if (questionInput) questionInput.value = item.question;
      if (answerInput) answerInput.value = item.answer;
      if (saveButton) saveButton.textContent = "Save changes";
      if (formTitle) formTitle.textContent = "Edit FAQ";
      setModalMessage("");
      openKnowledgeDialog();
      return;
    }

    const deleteButton = event.target.closest("[data-delete-index]");
    if (!deleteButton) return;
    if (!adminUnlocked) {
      showToast("Admin access required.", "error");
      return;
    }

    const item = knowledgeItems[Number.parseInt(deleteButton.dataset.deleteIndex, 10)];
    if (!item) return;

    createConfirmDialog({
      title: "Delete this FAQ?",
      description: "This removes the entry from the assistant and cannot be undone.",
      previewText: formatFaqQuestion(item.question),
      confirmLabel: "Delete",
      danger: true,
      solidDanger: true,
      onConfirm: async () => {
        try {
          await apiRequest("/api/knowledge/delete", {
            method: "POST",
            body: JSON.stringify({ question: item.question }),
          });
          showToast("FAQ deleted.", "success");
          await loadKnowledge();
        } catch (error) {
          showToast(error?.message || "Could not delete FAQ.", "error");
        }
      },
    });
  });

  document.getElementById("kbPagePrev")?.addEventListener("click", () => {
    if (kbCurrentPage > 1) {
      kbCurrentPage--;
      renderPaginatedKnowledge();
      document.querySelector(".kb-table-container")?.scrollTo({ top: 0 });
    }
  });
  document.getElementById("kbPageNext")?.addEventListener("click", () => {
    kbCurrentPage++;
    renderPaginatedKnowledge();
    document.querySelector(".kb-table-container")?.scrollTo({ top: 0 });
  });
  document.getElementById("kbPageNumbers")?.addEventListener("click", (event) => {
    const pageBtn = event.target.closest("[data-kb-page]");
    if (!pageBtn) return;
    const nextPage = Number.parseInt(pageBtn.dataset.kbPage, 10);
    if (Number.isFinite(nextPage) && nextPage >= 1 && nextPage !== kbCurrentPage) {
      kbCurrentPage = nextPage;
      renderPaginatedKnowledge();
      document.querySelector(".kb-table-container")?.scrollTo({ top: 0 });
    }
  });
  document.getElementById("kbCategoryPills")?.addEventListener("click", (event) => {
    const pill = event.target.closest("[data-kb-category]");
    if (!pill) return;
    const nextCat = pill.dataset.kbCategory;
    if (nextCat && nextCat !== kbActiveCategory) {
      kbActiveCategory = nextCat;
      kbCurrentPage = 1;
      renderPaginatedKnowledge();
      document.querySelector(".kb-table-container")?.scrollTo({ top: 0 });
    }
  });
  knowledgeList?.addEventListener("click", (event) => {
    if (!event.target.closest("#kbClearFiltersBtn")) return;
    kbActiveCategory = "all";
    kbCurrentPage = 1;
    const searchEl = document.getElementById("knowledgeSearch");
    if (searchEl) searchEl.value = "";
    renderPaginatedKnowledge();
  });
  document.getElementById("knowledgeSearch")?.addEventListener("input", () => {
    kbCurrentPage = 1;
    renderPaginatedKnowledge();
  });

  let authOpenedByKeyboard = false;
  const openAuthDialog = (event) => {
    authOpenedByKeyboard = Boolean(event && event.detail === 0);
    if (adminUnlocked) {
      const kbNavBtn = document.querySelector('.nav-item[data-section="knowledge-section"]');
      if (kbNavBtn) navigateToSection(kbNavBtn);
      showToast("Faculty & Staff Portal is already unlocked.", "normal");
      return;
    }
    showAdminMessage("");
    adminPassword?.classList.remove("input-error");
    adminAuthModal?.showModal();
    adminPassword?.focus();
  };

  adminAuthModal?.addEventListener("close", () => {
    if (!authOpenedByKeyboard) {
      setTimeout(() => {
        if (document.activeElement === openAdminModalBtn || document.activeElement === mobileAdminModalBtn) {
          document.activeElement.blur();
        }
      }, 0);
    }
    authOpenedByKeyboard = false;
  });

  async function login() {
    const password = adminPassword?.value.trim() || "";
    if (!password) {
      showAdminMessage("Enter the staff passcode.", "error");
      adminPassword?.classList.add("input-error");
      adminPassword?.focus();
      return;
    }
    adminPassword?.classList.remove("input-error");
    if (adminLoginButton) adminLoginButton.disabled = true;

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (response.status === 429) throw new Error(data?.error || "Too many attempts. Please try again later.");
      if (!response.ok || !data.authenticated) throw new Error(data?.message || "Invalid staff passcode.");

      setAdminToken(data.token || "");
      if (adminPassword) adminPassword.value = "";
      adminUnlocked = true;
      applyAdminState();
      adminAuthModal?.close();

      const kbNavBtn = document.querySelector('.nav-item[data-section="knowledge-section"]');
      if (kbNavBtn) navigateToSection(kbNavBtn);
      showToast("Faculty & Staff Portal unlocked.", "success");
    } catch (error) {
      adminUnlocked = false;
      applyAdminState();
      showAdminMessage(error?.message || "Admin login failed.", "error");
      adminPassword?.classList.add("input-error");
      adminPassword?.focus();
    } finally {
      if (adminLoginButton) adminLoginButton.disabled = false;
    }
  }

  openAdminModalBtn?.addEventListener("click", openAuthDialog);
  mobileAdminModalBtn?.addEventListener("click", openAuthDialog);
  closeAdminAuthBtn?.addEventListener("click", () => adminAuthModal?.close());
  adminLoginButton?.addEventListener("click", login);
  adminPassword?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      login();
    }
  });
  adminPassword?.addEventListener("input", () => {
    adminPassword.classList.remove("input-error");
    if (adminMessage && !adminMessage.hidden) showAdminMessage("");
  });

  adminLogoutButton?.addEventListener("click", () => {
    const token = getAdminToken();
    if (token) {
      fetch("/api/admin/logout", {
        method: "POST",
        headers: { "X-Admin-Token": token },
      }).catch(() => {});
    }
    adminUnlocked = false;
    setAdminToken("");
    applyAdminState();
    showToast("Portal locked.", "normal");
  });

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "A" || e.key === "a")) {
      e.preventDefault();
      if (adminAuthModal?.open) adminAuthModal.close();
      else {
        openAuthDialog(null);
        authOpenedByKeyboard = true;
      }
    }
  });

  const toggleBtn = document.getElementById("toggleAdminPassword");
  if (toggleBtn && adminPassword) {
    toggleBtn.addEventListener("click", () => {
      const show = adminPassword.type === "password";
      adminPassword.type = show ? "text" : "password";
      toggleBtn.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
      toggleBtn.setAttribute("aria-label", show ? "Hide passcode" : "Show passcode");
    });
  }

  if (getAdminToken()) {
    adminUnlocked = true;
  }
  applyAdminState();
  loadKnowledge();
}

/* ============================================================
   USER MESSAGE EDITING
   ============================================================ */

function handleUserMessageEdit(editBtn) {
  if (!editBtn || !chat || !chat.contains(editBtn)) return;
  if (requestInProgress) {
    showToast("Please wait for the current response to finish before editing.", "normal");
    return;
  }

  const row = editBtn.closest(".user-row");
  if (!row || row.dataset.hasFileAttachment === "true") return;

  const bubble = row.querySelector(".user-bubble");
  if (!bubble || bubble.querySelector(".user-edit-container")) return;

  const existingEdit = chat.querySelector(".user-edit-container .user-edit-cancel-btn");
  existingEdit?.click();

  let contentEl = bubble.querySelector(".user-message-content");
  let currentText = "";
  if (contentEl) {
    const clone = contentEl.cloneNode(true);
    clone.innerHTML = clone.innerHTML.replace(/<br\s*\/?>/gi, "\n");
    currentText = clone.textContent.trim();
  } else {
    currentText = getCleanBubbleText(bubble);
  }

  if (contentEl) contentEl.style.display = "none";
  const metaEl = bubble.querySelector(".message-meta");
  const actionsEl = bubble.querySelector(".user-reaction-actions");
  if (metaEl) metaEl.style.display = "none";
  if (actionsEl) actionsEl.style.display = "none";
  bubble.classList.add("is-editing");

  const editContainer = document.createElement("div");
  editContainer.className = "user-edit-container";
  editContainer.innerHTML = `
    <textarea class="user-edit-textarea" rows="1" aria-label="Edit your question"></textarea>
    <div class="user-edit-actions">
      <button type="button" class="user-edit-cancel-btn">Cancel</button>
      <button type="button" class="user-edit-save-btn">${ICONS.send}<span>Save &amp; Submit</span></button>
    </div>`;
  bubble.appendChild(editContainer);

  const textarea = editContainer.querySelector(".user-edit-textarea");
  textarea.value = currentText;
  const autoResize = () => {
    textarea.style.height = "auto";
    textarea.style.height = `${Math.max(44, Math.min(textarea.scrollHeight, 240))}px`;
  };
  textarea.addEventListener("input", autoResize);
  window.setTimeout(() => {
    textarea.focus();
    textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    autoResize();
  }, 20);

  const cancelEdit = () => {
    editContainer.remove();
    bubble.classList.remove("is-editing");
    if (contentEl) contentEl.style.display = "";
    if (metaEl) metaEl.style.display = "";
    if (actionsEl) actionsEl.style.display = "";
  };

  editContainer.querySelector(".user-edit-cancel-btn").addEventListener("click", cancelEdit);

  const submitEdit = async () => {
    if (requestInProgress) return;
    const newText = textarea.value.trim();
    if (!newText) {
      textarea.focus();
      return;
    }
    if (newText === currentText) {
      cancelEdit();
      return;
    }

    const originalContentHtml = contentEl ? contentEl.innerHTML : null;
    const originalQuestion = row.dataset.question;
    const originalTime = bubble.querySelector(".message-meta.timestamp span")?.textContent;
    const laterRows = [];
    let laterRow = row.nextElementSibling;
    while (laterRow) {
      laterRows.push(laterRow);
      laterRow = laterRow.nextElementSibling;
    }

    const assistantRow = row.nextElementSibling;
    const editedEntryId =
      assistantRow?.classList.contains("assistant-row") ? assistantRow.dataset.entryId || "" : "";

    editContainer.remove();
    bubble.classList.remove("is-editing");

    if (!contentEl) {
      contentEl = document.createElement("div");
      contentEl.className = "user-message-content";
      if (metaEl) bubble.insertBefore(contentEl, metaEl);
      else bubble.appendChild(contentEl);
    }
    contentEl.innerHTML = escapeHtml(newText).replace(/\n/g, "<br>");
    contentEl.style.display = "";
    row.dataset.question = newText;

    const timeSpan = bubble.querySelector(".message-meta.timestamp span");
    if (timeSpan) timeSpan.textContent = getCurrentTime();
    if (metaEl) metaEl.style.display = "";
    if (actionsEl) actionsEl.style.display = "";

    let next = row.nextElementSibling;
    while (next) {
      const toRemove = next;
      next = next.nextElementSibling;
      toRemove.remove();
    }
    saveChatData();

    requestInProgress = true;
    const sendButton = form?.querySelector('button[type="submit"]');
    if (input) input.disabled = true;
    if (sendButton) sendButton.disabled = true;

    let ok = false;
    try {
      ok = await generateResponse(newText, { editedEntryId });
    } finally {
      requestInProgress = false;
      if (input) {
        input.disabled = false;
        input.focus();
      }
      updateSendButtonState();
    }

    if (!ok && row.isConnected && chat.contains(row)) {
      if (originalContentHtml !== null && contentEl) {
        contentEl.innerHTML = originalContentHtml;
      }
      if (originalQuestion === undefined) delete row.dataset.question;
      else row.dataset.question = originalQuestion;
      if (originalTime !== undefined && timeSpan) timeSpan.textContent = originalTime;
      let rem = row.nextElementSibling;
      while (rem) {
        const toRem = rem;
        rem = rem.nextElementSibling;
        toRem.remove();
      }
      laterRows.forEach((savedRow) => chat.appendChild(savedRow));
      saveChatData();
    }
  };

  editContainer.querySelector(".user-edit-save-btn").addEventListener("click", submitEdit);
  textarea.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitEdit();
    }
  });
}

/* ============================================================
   THEME MANAGEMENT (Light Apple Default + Dark Override)
   ============================================================ */

function applyTheme(isDark) {
  document.body.classList.toggle("dark-mode", isDark);
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  if (metaScheme) metaScheme.content = isDark ? "dark" : "light";

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) themeColorMeta.content = isDark ? "#0F1115" : "#F5F5F7";

  const globalThemeBtn = document.getElementById("globalThemeToggleBtn");
  if (globalThemeBtn) {
    globalThemeBtn.setAttribute("aria-pressed", String(isDark));
    globalThemeBtn.setAttribute("aria-label", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
    globalThemeBtn.innerHTML = isDark
      ? `${ICONS.sun}<span>Light Mode</span>`
      : `${ICONS.moon}<span>Dark Mode</span>`;
  }
}

function loadSettings() {
  let saved = {};
  try {
    saved = JSON.parse(getStorageItem("chatbotSettings") || "{}");
  } catch (_) {}
  applyTheme(Boolean(saved.darkMode));
}

/* ============================================================
   GLOBAL EVENT LISTENERS & INITIALIZATION
   ============================================================ */

if (form && input) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (requestInProgress) return;
    const value = input.value.trim();
    if (!value) {
      input.focus();
      return;
    }

    requestInProgress = true;
    const sendButton = form.querySelector('button[type="submit"]');
    try {
      addUserMessage(value);
      input.value = "";
      input.disabled = true;
      if (sendButton) sendButton.disabled = true;
      await generateResponse(value);
    } finally {
      requestInProgress = false;
      input.disabled = false;
      updateSendButtonState();
      input.focus();
    }
  });

  input.addEventListener("input", () => {
    updateSendButtonState();
    if (!chat) return;
    if (input.value.trim().length > 0) {
      if (!userTypingRow) {
        userTypingRow = document.createElement("div");
        userTypingRow.className = "message-row user-row typing-indicator-row";
        userTypingRow.innerHTML = `<div class="typing-indicator-text">Typing...</div>`;
      }
      if (!userTypingRow.isConnected) {
        const wasNearBottom = chat.scrollHeight - chat.scrollTop - chat.clientHeight < 150;
        chat.appendChild(userTypingRow);
        if (wasNearBottom) chat.scrollTop = chat.scrollHeight;
      }
    } else {
      hideUserTyping();
    }
  });
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const starterCard = event.target.closest(".starter-prompt-card[data-prompt]");
  if (starterCard) {
    event.preventDefault();
    submitPromptText(starterCard.dataset.prompt);
    return;
  }

  const recentBtn = event.target.closest(".sidebar-recent-item[data-history-id]");
  if (recentBtn) {
    event.preventDefault();
    openConversationFromHistory(recentBtn.dataset.historyId);
    return;
  }

  const deleteHistoryBtn = event.target.closest(".delete-history-btn[data-history-id]");
  if (deleteHistoryBtn) {
    event.preventDefault();
    deleteHistoryConversation(deleteHistoryBtn.dataset.historyId);
    return;
  }

  const historyTrigger = event.target.closest(".history-item-trigger[data-history-id]");
  if (historyTrigger) {
    event.preventDefault();
    openPreviewFromHistory(historyTrigger.dataset.historyId);
    return;
  }

  if (event.target.closest("#historyPreviewLoadBtn")) {
    const id = event.target.closest("#historyPreviewLoadBtn")?.dataset.historyId;
    if (id) openConversationFromHistory(id);
    return;
  }

  const refreshBtn = event.target.closest(".chatbot-refresh-btn");
  if (refreshBtn) {
    const row = refreshBtn.closest(".assistant-row");
    if (row) refreshAnswer(row, refreshBtn);
    return;
  }

  const editBtn = event.target.closest(".user-edit-btn");
  if (editBtn) {
    event.preventDefault();
    handleUserMessageEdit(editBtn);
    return;
  }

  const copyBtn = event.target.closest(".copy-btn");
  if (copyBtn) {
    const assistantBubble = copyBtn.closest(".assistant-bubble");
    const userBubble = copyBtn.closest(".user-bubble");
    let textToCopy = "";
    if (assistantBubble) {
      textToCopy = assistantBubble.querySelector(".assistant-content")?.textContent.trim() || "";
    } else if (userBubble) {
      const content = userBubble.querySelector(".user-message-content");
      if (content) {
        const clone = content.cloneNode(true);
        clone.innerHTML = clone.innerHTML.replace(/<br\s*\/?>/gi, "\n");
        textToCopy = clone.textContent.trim();
      } else {
        textToCopy = getCleanBubbleText(userBubble);
      }
    }
    if (textToCopy && navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        copyBtn.innerHTML = ICONS.check;
        window.setTimeout(() => {
          if (copyBtn.isConnected) copyBtn.innerHTML = ICONS.copy;
        }, 1800);
      }).catch(() => {});
    }
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target instanceof Element ? event.target : document.activeElement;
  if (
    target &&
    (target.matches("input, textarea, select") ||
      target.isContentEditable ||
      document.querySelector("dialog[open]"))
  ) {
    return;
  }
  event.preventDefault();
  if (input && !input.disabled) input.focus();
});

clearHistoryButton?.addEventListener("click", (e) => {
  e.preventDefault();
  if (!mergedHistoryItems().length && !chat?.querySelector(".user-bubble")) {
    showToast("No conversation history is currently present.", "normal");
    return;
  }
  createConfirmDialog({
    title: "Clear all conversation history?",
    description: "This removes saved conversations from the active workspace.",
    confirmLabel: "Clear All",
    danger: true,
    onConfirm: executeClearAllHistory,
  });
});

document.getElementById("exportHistoryButtonUI")?.addEventListener("click", () => {
  confirmExportHistoryUI();
});

document.getElementById("historyStartNewChatBtn")?.addEventListener("click", () => {
  if (newChatButton) navigateToSection(newChatButton);
  startNewChat();
});

document.getElementById("historySearchInput")?.addEventListener("input", filterHistoryItems);

document.getElementById("globalThemeToggleBtn")?.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  const nextDark = !document.body.classList.contains("dark-mode");
  applyTheme(nextDark);
  setStorageItem("chatbotSettings", JSON.stringify({ darkMode: nextDark }));
});

window.addEventListener("storage", (e) => {
  if (e.key === "chatbotSettings") {
    loadSettings();
  }
});

const engineModeSelect = document.getElementById("engineModeSelect");
const engineModeButton = document.getElementById("engineModeButton");
const engineModeMenu = document.getElementById("engineModeMenu");
const engineModeLabel = document.getElementById("engineModeLabel");
const engineStatusPill = document.getElementById("engineStatusPill");
const engineStatusText = document.getElementById("engineStatusText");

const ENGINE_MODE_META = {
  auto: { label: "Smart Mode", title: "Smart Mode — College FAQs + AI together" },
  offline: { label: "Offline Mode", title: "Offline Mode — Saved college FAQs only" },
  web: { label: "Web Search", title: "Web Search — Latest web information" },
};

function syncEngineModeUI(mode) {
  const safeMode = ENGINE_MODE_META[mode] ? mode : "auto";
  const meta = ENGINE_MODE_META[safeMode];
  if (engineModeSelect && engineModeSelect.value !== safeMode) {
    engineModeSelect.value = safeMode;
  }
  if (engineStatusPill) {
    engineStatusPill.className = `engine-status-pill ${safeMode}`;
    engineStatusPill.title = meta.title;
  }
  if (engineStatusText) {
    engineStatusText.textContent = meta.label;
  }
  if (engineModeLabel) {
    engineModeLabel.textContent = meta.label;
  }
  if (engineModeButton) {
    engineModeButton.setAttribute("aria-label", `Assistant mode: ${meta.label}`);
  }
  if (engineModeMenu) {
    engineModeMenu.querySelectorAll(".engine-mode-option[data-mode]").forEach((opt) => {
      opt.setAttribute("aria-selected", String(opt.dataset.mode === safeMode));
    });
  }
}

function setEngineMenuOpen(isOpen, focusSelected = false) {
  if (!engineModeButton || !engineModeMenu) return;
  engineModeButton.setAttribute("aria-expanded", String(isOpen));
  engineModeMenu.hidden = !isOpen;
  if (isOpen && focusSelected) {
    const selected =
      engineModeMenu.querySelector('.engine-mode-option[aria-selected="true"]') ||
      engineModeMenu.querySelector(".engine-mode-option");
    selected?.focus();
  }
}

if (engineModeSelect) {
  engineModeSelect.addEventListener("change", () => {
    syncEngineModeUI(engineModeSelect.value);
  });
  syncEngineModeUI(engineModeSelect.value);
}

if (engineModeButton && engineModeMenu && engineModeSelect) {
  engineModeButton.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = engineModeButton.getAttribute("aria-expanded") === "true";
    setEngineMenuOpen(!isOpen, false);
  });

  engineModeButton.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setEngineMenuOpen(true, true);
    } else if (e.key === "Escape") {
      setEngineMenuOpen(false, false);
    }
  });

  engineModeMenu.querySelectorAll(".engine-mode-option[data-mode]").forEach((opt) => {
    opt.addEventListener("click", (e) => {
      e.stopPropagation();
      const nextMode = opt.dataset.mode;
      if (nextMode && ENGINE_MODE_META[nextMode]) {
        engineModeSelect.value = nextMode;
        engineModeSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      setEngineMenuOpen(false, false);
      engineModeButton.focus();
    });
  });

  engineModeMenu.addEventListener("keydown", (e) => {
    const options = [...engineModeMenu.querySelectorAll(".engine-mode-option[data-mode]")];
    const currentIndex = options.indexOf(document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = options[(currentIndex + 1 + options.length) % options.length];
      next?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = options[(currentIndex - 1 + options.length) % options.length];
      prev?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      options[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      options[options.length - 1]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setEngineMenuOpen(false, false);
      engineModeButton.focus();
    } else if (e.key === "Tab") {
      setEngineMenuOpen(false, false);
    }
  });

  document.addEventListener("click", (e) => {
    if (!engineModeMenu.hidden && !e.target.closest?.("#engineDropdown")) {
      setEngineMenuOpen(false, false);
    }
  });
}

exitBtn?.addEventListener("click", () => {
  createConfirmDialog({
    title: "Exit Chatbot Assistant?",
    description: "You can return to the workspace at any time.",
    confirmLabel: "Exit",
    danger: true,
    onConfirm: () => {
      const overlay = document.createElement("div");
      overlay.style.cssText =
        "position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;background:var(--bg-main);padding:20px;";
      overlay.innerHTML = `
        <div style="text-align:center;color:var(--text-primary);background:var(--surface-container);border:1px solid var(--border);border-radius:11px;padding:37px;max-width:420px;width:100%;">
          <h1 style="font-family:var(--font-display);font-size:28px;font-weight:600;margin-bottom:8px;">Session Ended</h1>
          <p style="color:var(--text-muted);font-size:15px;margin-bottom:24px;">Thank you for using CTC Chatbot Assistant.</p>
          <button id="exitReloadBtn" type="button" class="btn-primary">Return to Chat</button>
        </div>`;
      document.body.appendChild(overlay);
      overlay.querySelector("#exitReloadBtn")?.addEventListener("click", () => window.location.reload());
      const shell = document.querySelector(".app-shell");
      if (shell) shell.style.display = "none";
    },
  });
});

function dismissWelcomeScreen() {
  const welcomeScreen = document.getElementById("entryWelcomeScreen");
  if (!welcomeScreen) return;
  welcomeScreen.classList.add("hide");
  window.setTimeout(() => welcomeScreen.remove(), 300);
}

function submitPromptText(rawPrompt) {
  const prompt = String(rawPrompt || "").trim();
  if (!prompt || !input || !form) return;
  if (newChatButton) navigateToSection(newChatButton);
  input.value = prompt;
  updateSendButtonState();
  if (!requestInProgress && !input.disabled) {
    if (typeof form.requestSubmit === "function") {
      form.requestSubmit();
    } else {
      form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    }
  } else {
    input.focus();
  }
}

document.getElementById("enterChatbotButton")?.addEventListener("click", () => {
  dismissWelcomeScreen();
  if (input && !input.disabled) input.focus();
});

window.addEventListener("beforeunload", () => {
  if (activeRequestController) {
    try {
      activeRequestController.abort();
    } catch (_) {}
    activeRequestController = null;
  }
});

window.addEventListener("offline", markApiOffline);
window.addEventListener("online", markApiChecking);

function initializeChatbot() {
  markApiChecking();
  loadSettings();
  loadChatData();
  renderHistory();
  if (chat && !chat.querySelector(".message-row")) {
    restoreChatWelcomeState();
  }
  repairChatAvatars(document);
  initFileAttachment();
  initKnowledgeAndAdmin();
  updateSendButtonState();
  loadServerConfig().then(() => {
    if (!statelessMode) loadBackendHistory();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeChatbot, { once: true });
} else {
  initializeChatbot();
}
