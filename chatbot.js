/**
 * PPI FAQ assistant — matches user text to PPI_FAQ_DATA (faq-data.js).
 */
(function () {
  var STOP = new Set([
    "the", "and", "for", "are", "but", "not", "you", "all", "can", "her", "was", "one", "our", "out", "day", "get", "has", "him", "his", "how", "its", "may", "new", "now", "old", "see", "two", "way", "who", "boy", "did", "let", "put", "say", "she", "too", "use", "any", "ask", "off", "why", "with", "from", "have", "this", "that", "what", "when", "your", "about", "into", "just", "like", "more", "some", "than", "them", "then", "they", "very", "will", "also", "each", "make", "most", "only", "such", "take", "been", "call", "come", "could", "first", "here", "know", "over", "think", "want", "well", "were", "after", "before", "being", "both", "does", "done", "even", "ever", "good", "help", "made", "many", "much",     "must", "need", "same", "tell", "work", "year", "in", "on", "at", "it", "if", "or", "so", "as", "by", "be", "am", "an", "we", "he", "do", "my", "me", "go", "no", "up", "us"
  ]);

  function escapeHtml(s) {
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function tokenize(text) {
    if (!text) return [];
    var lower = text.toLowerCase().replace(/[^\w\s\u0900-\u097F]/g, " ");
    return lower.split(/\s+/).filter(function (w) {
      return w.length > 1 && !STOP.has(w);
    });
  }

  function tokensFromFaq(faq) {
    var blob = faq.question + " " + (faq.keywords || []).join(" ");
    return tokenize(blob);
  }

  /** Padded, lowercased query for whole-word phrase checks (avoids "men" in "installments"). */
  function paddedNormalizedQuery(raw) {
    var inner = (raw || "")
      .toLowerCase()
      .replace(/[^\w\s\u0900-\u097F]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return " " + inner + " ";
  }

  /** Keyword must appear as full word(s), not as substring inside another word. */
  function keywordMatchesWholeWords(paddedQuery, keyword) {
    var k = (keyword || "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");
    if (k.length < 2) return false;
    var parts = k.split(" ").filter(function (p) {
      return p.length > 0;
    });
    if (!parts.length) return false;
    var pattern = parts
      .map(function (p) {
        return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      })
      .join("\\s+");
    var re = new RegExp("(?:^|\\s)" + pattern + "(?:\\s|$)", "i");
    return re.test(paddedQuery);
  }

  function scoreQueryAgainstFaq(queryTokens, rawQuery, faq) {
    var faqTokens = tokensFromFaq(faq);
    if (!faqTokens.length) return 0;
    var set = {};
    faqTokens.forEach(function (t) {
      set[t] = true;
    });
    var hits = 0;
    queryTokens.forEach(function (t) {
      if (set[t]) hits += 1;
    });
    var phraseBonus = 0;
    var padded = paddedNormalizedQuery(rawQuery);
    (faq.keywords || []).forEach(function (kw) {
      if (keywordMatchesWholeWords(padded, kw)) phraseBonus += 2;
    });
    return hits + phraseBonus;
  }

  function findBestFaq(query) {
    var data = window.PPI_FAQ_DATA;
    if (!data || !data.length) return null;
    var qTokens = tokenize(query);
    if (!qTokens.length) return null;
    var best = null;
    var bestScore = 0;
    data.forEach(function (faq) {
      var s = scoreQueryAgainstFaq(qTokens, query, faq);
      if (s > bestScore) {
        bestScore = s;
        best = faq;
      }
    });
    if (bestScore < 1) return null;
    return { faq: best, score: bestScore };
  }

  function buildUI() {
    var root = document.createElement("div");
    root.className = "ppi-chat-root";
    root.setAttribute("aria-live", "polite");
    root.innerHTML =
      '<button type="button" class="ppi-chat-toggle" aria-expanded="false" aria-controls="ppi-chat-panel" title="Ask about PPI">' +
      '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>' +
      "</button>" +
      '<div id="ppi-chat-panel" class="ppi-chat-panel" role="dialog" aria-label="FAQ assistant">' +
      '<div class="ppi-chat-header"><h3>PPI FAQ assistant</h3><p>Ask about courses, fees, careers, or PPI.</p></div>' +
      '<div class="ppi-chat-messages" id="ppi-chat-messages"></div>' +
      '<div class="ppi-chat-suggestions" id="ppi-chat-suggestions"></div>' +
      '<form class="ppi-chat-form" id="ppi-chat-form">' +
      '<input type="text" class="ppi-chat-input" id="ppi-chat-input" placeholder="Type your question…" autocomplete="off" maxlength="500" />' +
      '<button type="submit" class="ppi-chat-send">Send</button>' +
      "</form>" +
      '<div class="ppi-chat-footer">Still unsure? See <a href="#faq">all FAQs</a>, <a href="#enquiry">enquiry form</a>, or WhatsApp on the site.</div>' +
      "</div>";
    document.body.appendChild(root);

    var toggle = root.querySelector(".ppi-chat-toggle");
    var panel = root.querySelector(".ppi-chat-panel");
    var messagesEl = root.querySelector("#ppi-chat-messages");
    var suggestionsEl = root.querySelector("#ppi-chat-suggestions");
    var form = root.querySelector("#ppi-chat-form");
    var input = root.querySelector("#ppi-chat-input");

    var chips = [
      "Fees and installments",
      "Placement and internship",
      "Who teaches at PPI?",
      "Do I need my own DSLR?",
      "1 year diploma"
    ];

    chips.forEach(function (label) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ppi-chat-chip";
      b.textContent = label;
      b.addEventListener("click", function () {
        input.value = label;
        submitQuestion(label);
      });
      suggestionsEl.appendChild(b);
    });

    function appendMsg(role, htmlOrText, isHtml) {
      var div = document.createElement("div");
      div.className = "ppi-chat-msg ppi-chat-msg--" + role;
      if (isHtml) div.innerHTML = htmlOrText;
      else div.textContent = htmlOrText;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function welcome() {
      appendMsg(
        "bot",
        "Hi! I can answer common questions about professional photography and PPI. Try one of the topics below or type your own.",
        false
      );
    }

    function submitQuestion(text) {
      var q = (text || "").trim();
      if (!q) return;
      appendMsg("user", q, false);
      input.value = "";
      var match = findBestFaq(q);
      if (match && match.faq) {
        var body = escapeHtml(match.faq.answer).replace(/\n/g, "<br>");
        appendMsg("bot", "<strong>" + escapeHtml(match.faq.question) + "</strong>" + body, true);
      } else {
        appendMsg(
          "bot",
          "I could not match that to our FAQs. For course fees, batches, and personal advice, use the enquiry form or WhatsApp on this page — our team replies quickly.",
          false
        );
      }
    }

    toggle.addEventListener("click", function () {
      var open = !panel.classList.contains("is-open");
      panel.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && !messagesEl.dataset.inited) {
        messagesEl.dataset.inited = "1";
        welcome();
        input.focus();
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      submitQuestion(input.value);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("is-open")) {
        panel.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildUI);
  } else {
    buildUI();
  }
})();
