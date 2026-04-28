import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const indexPath = path.join(__dirname, "index.html");
const useCRLF = fs.readFileSync(indexPath, "utf8").includes("\r\n");
let html = fs.readFileSync(indexPath, "utf8").replace(/\r\n/g, "\n");

const oldFaq = `    <section class="section section-alt">
      <div class="container">
        <h2>Frequently Asked Questions</h2>
        <div class="faq-list">
          <details>
            <summary>Do I need my own camera to join?</summary>
            <p>No. PPI provides camera and computer access for practical training.</p>
          </details>
          <details>
            <summary>Can beginners join?</summary>
            <p>Yes. Beginner, intermediate, and advanced pathways are available.</p>
          </details>
          <details>
            <summary>Are there installment options?</summary>
            <p>Yes. Course fees are available in easy installments.</p>
          </details>
          <details>
            <summary>Do you provide placement support?</summary>
            <p>Placement and internship support is available for 6-month and 1-year tracks.</p>
          </details>
        </div>
      </div>
    </section>`;

const newFaq = fs.readFileSync(path.join(__dirname, "_faq-section.html"), "utf8").trimEnd().replace(/\r\n/g, "\n");
if (html.includes(oldFaq)) {
  html = html.replace(oldFaq, newFaq);
} else if (html.includes('id="faq"')) {
  const re = /\n    <section id="faq"[\s\S]*?\n    <\/section>/;
  if (!re.test(html)) {
    console.error("Could not find existing #faq section to replace.");
    process.exit(1);
  }
  html = html.replace(re, "\n" + newFaq);
} else {
  console.error("Old FAQ block not found and no #faq section — index.html may have changed.");
  process.exit(1);
}

const faqJson = fs.readFileSync(path.join(__dirname, "_faq-schema.json"), "utf8").trim();
const faqLd = `  <script type="application/ld+json">\n${faqJson}\n  </script>`;

if (html.includes('"@type": "FAQPage"')) {
  console.log("FAQPage schema already present, skipping inject.");
} else {
  const needle = `\n  </script>\n</head>`;
  if (!html.includes(needle)) {
    console.error("Could not find first </script> before </head> (expected JSON-LD block).");
    process.exit(1);
  }
  html = html.replace(needle, `\n  </script>\n${faqLd}\n</head>`);
}

const canonical = `  <link rel="canonical" href="https://professionalphotographyinstitute.com/">`;
if (!html.includes('rel="canonical"')) {
  html = html.replace(
    `  <meta name="theme-color" content="#ff6726">`,
    `  <meta name="theme-color" content="#ff6726">\n${canonical}`
  );
}

if (!html.includes('property="og:url"')) {
  html = html.replace(
    `  <meta property="og:type" content="website">`,
    `  <meta property="og:type" content="website">\n  <meta property="og:url" content="https://professionalphotographyinstitute.com/">`
  );
}

if (!html.includes('href="#faq"')) {
  html = html.replace(
    `        <a href="#why-ppi">Why PPI</a>\n        <a href="#contact">Contact</a>`,
    `        <a href="#why-ppi">Why PPI</a>\n        <a href="#faq">FAQ</a>\n        <a href="#contact">Contact</a>`
  );
}

const kwOld = `content="photography course Gurgaon, professional photography institute, videography course, diploma photography"`;
const kwNew = `content="photography course Gurgaon, professional photography institute, videography course, diploma photography, photography career India, photography course fees India, PPI Gurgaon FAQ"`;
if (html.includes(kwOld) && !html.includes("PPI Gurgaon FAQ")) {
  html = html.replace(kwOld, kwNew);
}

const metaOld = `content="Join Professional Photography Institute Gurgaon for 8-day to 1-year courses in photography, videography, and editing with studio + outdoor practical training."`;
const metaNew = `content="Join Professional Photography Institute Gurgaon for 8-day to 1-year courses in photography, videography, and editing with studio + outdoor practical training. FAQs cover fees, careers in India, placements, and PPI faculty."`;
if (html.includes(metaOld) && !html.includes("FAQs cover fees")) {
  html = html.replace(metaOld, metaNew);
}

if (useCRLF) html = html.replace(/\n/g, "\r\n");
fs.writeFileSync(indexPath, html, "utf8");
console.log("Patched index.html");
