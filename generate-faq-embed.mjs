import fs from "fs";
import path from "path";
import vm from "vm";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const faqPath = path.join(__dirname, "faq-data.js");
const src = fs.readFileSync(faqPath, "utf8");
const ctx = { window: {} };
vm.runInNewContext(src, ctx);
const data = ctx.window.PPI_FAQ_DATA;

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function answerToHtml(answer) {
  const lines = answer.split("\n");
  const parts = [];
  let buf = [];
  let list = [];

  function flushPara() {
    const t = buf.join(" ").replace(/\s+/g, " ").trim();
    if (t) parts.push("<p>" + escapeHtml(t) + "</p>");
    buf = [];
  }
  function flushList() {
    if (!list.length) return;
    parts.push(
      "<ul>" +
        list.map((item) => "<li>" + escapeHtml(item) + "</li>").join("") +
        "</ul>"
    );
    list = [];
  }

  for (const line of lines) {
    const trimmed = line.trim();
    const bullet = trimmed.match(/^[•\-]\s*(.+)$/);
    if (bullet) {
      flushPara();
      list.push(bullet[1]);
    } else if (trimmed === "") {
      flushPara();
      flushList();
    } else {
      flushList();
      buf.push(trimmed);
    }
  }
  flushPara();
  flushList();
  return parts.join("\n");
}

let detailsHtml = "";
for (const item of data) {
  const id = item.id;
  detailsHtml += `
          <details class="faq-item" id="faq-${id}">
            <summary>${escapeHtml(item.question)}</summary>
            <div class="faq-answer">
              ${answerToHtml(item.answer)}
            </div>
          </details>`;
}

const faqSection = `    <section id="faq" class="section section-alt" aria-labelledby="faq-heading">
      <div class="container">
        <h2 id="faq-heading">Frequently asked questions</h2>
        <p class="faq-intro">Answers about professional photography careers in India, PPI courses, fees, placements, and training. Use the chat button for quick keyword search.</p>
        <div class="faq-list">${detailsHtml}
        </div>
      </div>
    </section>`;

function answerPlain(answer) {
  return answer.replace(/^[•\-]\s*/gm, "– ").replace(/\n+/g, " ").replace(/\s+/g, " ").trim();
}

const mainEntity = data.map((item) => ({
  "@type": "Question",
  name: item.question,
  acceptedAnswer: {
    "@type": "Answer",
    text: answerPlain(item.answer),
  },
}));

const schema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity,
};

const schemaJson = JSON.stringify(schema, null, 2);

fs.writeFileSync(path.join(__dirname, "_faq-section.html"), faqSection, "utf8");
fs.writeFileSync(path.join(__dirname, "_faq-schema.json"), schemaJson, "utf8");
console.log("Wrote _faq-section.html and _faq-schema.json");

const r = spawnSync(process.execPath, ["apply-faq-to-index.mjs"], {
  cwd: __dirname,
  stdio: "inherit",
});
if (r.status !== 0) process.exit(r.status ?? 1);
