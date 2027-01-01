import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('/usr/local/share/bun-global/node_modules/playwright-core');

const ROOT = process.cwd();
const OUT_PDF = path.join(ROOT, 'public/downloads/Veera_Computers_Admin_Panel_Tutorial_Hindi.pdf');
const OUT_HTML = path.join(ROOT, 'public/downloads/Veera_Computers_Admin_Panel_Tutorial_Hindi.html');

function dataUri(relPath, mime) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return '';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

const logoColor = dataUri('src/assets/images/veera_logo_main.jpeg', 'image/jpeg');
const logoBw = dataUri('public/assets/veera_logo_bw.png', 'image/png');
const imgCbSheet = dataUri('public/assets/aistudio/image_b0029c06.png', 'image/png');
const imgOrderSummary = dataUri('public/assets/aistudio/image_a575880a.png', 'image/png');
const imgNoStock = dataUri('public/assets/aistudio/image_0df47795.png', 'image/png');

const html = `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8" />
<title>वीरा कंप्यूटर्स — एडमिन पैनल सम्पूर्ण उपयोग गाइड (हिंदी)</title>
<style>
  @font-face {
    font-family: 'NotoDeva';
    src: url('file:///usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf') format('truetype');
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: 'NotoDeva';
    src: url('file:///usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf') format('truetype');
    font-weight: 700;
    font-style: normal;
  }
  @font-face {
    font-family: 'NotoSerifDeva';
    src: url('file:///usr/share/fonts/truetype/noto/NotoSerifDevanagari-Bold.ttf') format('truetype');
    font-weight: 700;
    font-style: normal;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  @page {
    size: A4 portrait;
    margin: 10mm 11mm 12mm 11mm;
    @bottom-left {
      content: "वीरा कंप्यूटर्स (veerait.com) — एडमिन पैनल हिंदी ट्यूटोरियल";
      font-family: 'NotoDeva', sans-serif;
      font-size: 7.5px;
      color: #64748b;
    }
    @bottom-right {
      content: "पृष्ठ " counter(page) " / " counter(pages);
      font-family: 'NotoDeva', sans-serif;
      font-size: 7.5px;
      color: #334155;
      font-weight: 700;
    }
  }

  @page :first {
    margin: 0;
    @bottom-left { content: none; }
    @bottom-right { content: none; }
  }

  body {
    font-family: 'NotoDeva', 'Liberation Sans', sans-serif;
    color: #1e293b;
    background: #ffffff;
    font-size: 9.2pt;
    line-height: 1.45;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* Cover Page */
  .cover {
    width: 210mm;
    height: 297mm;
    background: linear-gradient(155deg, #0b1c36 0%, #123c69 52%, #1d63ab 100%);
    color: #fff;
    padding: 16mm 18mm 14mm 18mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 8mm;
    position: relative;
    overflow: hidden;
    page-break-after: always;
  }
  .cover::before {
    content: "";
    position: absolute;
    width: 360px; height: 360px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 70%);
    top: -100px; right: -100px;
  }
  .cover::after {
    content: "";
    position: absolute;
    width: 300px; height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(245,158,11,0.18) 0%, transparent 70%);
    bottom: -80px; left: -80px;
  }
  .cover-top {
    position: relative; z-index: 2;
    display: flex; justify-content: space-between; align-items: center;
  }
  .logo-badge {
    background: #ffffff;
    border-radius: 18px;
    padding: 10px 18px;
    display: inline-flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 12px 30px rgba(0,0,0,0.25);
  }
  .logo-badge img {
    width: 72px; height: 72px; object-fit: contain; display: block;
  }
  .logo-badge-text strong {
    display: block; color: #0f172a; font-size: 16pt; font-weight: 700; line-height: 1.15;
  }
  .logo-badge-text span {
    display: block; color: #d97706; font-size: 8.5pt; font-weight: 700;
  }
  .cover-pill {
    background: rgba(255,255,255,0.14);
    border: 1px solid rgba(255,255,255,0.28);
    color: #f8fafc;
    padding: 6px 14px;
    border-radius: 999px;
    font-size: 9pt;
    font-weight: 700;
  }
  .cover-center {
    position: relative; z-index: 2;
    margin-top: 0;
  }
  .cover-kicker {
    display: inline-block;
    background: #f59e0b;
    color: #0f172a;
    font-weight: 700;
    font-size: 9pt;
    padding: 4px 12px;
    border-radius: 6px;
    margin-bottom: 10px;
  }
  .cover-title {
    font-family: 'NotoSerifDeva', 'NotoDeva', sans-serif;
    font-size: 29pt;
    font-weight: 700;
    line-height: 1.24;
    margin-bottom: 10px;
    text-shadow: 0 4px 14px rgba(0,0,0,0.2);
  }
  .cover-sub {
    font-size: 11.2pt;
    line-height: 1.55;
    color: #dbeafe;
    max-width: 96%;
    margin-bottom: 14px;
  }
  .cover-highlights {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    max-width: 100%;
  }
  .ch-card {
    background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 12px;
    padding: 10px 14px;
    font-size: 9.5pt;
  }
  .ch-card strong { color: #fde68a; display: block; font-size: 10pt; margin-bottom: 2px; }
  .cover-preview {
    position: relative; z-index: 2;
    background: rgba(255,255,255,0.96);
    border-radius: 14px;
    padding: 8px;
    box-shadow: 0 20px 50px rgba(0,0,0,0.4);
  }
  .cover-preview img {
    width: 100%;
    height: auto;
    border-radius: 8px;
    display: block;
    border: 1px solid #cbd5e1;
  }
  .cover-preview-cap {
    text-align: center;
    color: #334155;
    font-size: 8.5pt;
    font-weight: 700;
    margin-top: 5px;
  }
  .cover-footer {
    position: relative; z-index: 2;
    border-top: 1px solid rgba(255,255,255,0.22);
    padding-top: 12px;
    display: flex;
    justify-content: space-between;
    font-size: 9pt;
    color: #cbd5e1;
  }

  /* Page Break Helpers */
  .page-break { page-break-before: always; }
  .avoid-break { break-inside: avoid; page-break-inside: avoid; }

  /* Headings */
  .section-header {
    display: flex;
    align-items: center;
    gap: 10px;
    background: linear-gradient(90deg, #0f294a 0%, #1d63ab 100%);
    color: #ffffff;
    padding: 7px 13px;
    border-radius: 9px;
    margin-bottom: 8px;
    margin-top: 10px;
    break-after: avoid;
  }
  .section-header.first { margin-top: 0; }
  .sec-num {
    width: 26px; height: 26px;
    background: #f59e0b;
    color: #0f172a;
    font-weight: 700;
    font-size: 11pt;
    border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .sec-title h2 { font-size: 12pt; font-weight: 700; line-height: 1.2; }
  .sec-title small { font-size: 7.6pt; color: #dbeafe; display: block; font-weight: 400; }

  h3.sub {
    font-size: 9.8pt;
    font-weight: 700;
    color: #0f294a;
    margin: 8px 0 4px 0;
    padding-left: 7px;
    border-left: 4px solid #1d63ab;
    break-after: avoid;
  }

  p { margin-bottom: 4px; font-size: 8.8pt; color: #1e293b; }

  /* TOC */
  .toc-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 5px;
    margin-top: 6px;
  }
  .toc-item {
    border: 1px solid #cbd5e1;
    border-left: 4px solid #1d63ab;
    border-radius: 7px;
    padding: 4px 8px;
    background: #f8fafc;
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 8.2pt;
  }
  .toc-num {
    background: #0f294a; color: #fff;
    font-weight: 700; font-size: 7.4pt;
    width: 19px; height: 19px;
    border-radius: 5px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .toc-item strong { color: #0f172a; display: block; font-size: 8.4pt; line-height: 1.2; }
  .toc-item span { color: #64748b; font-size: 7.1pt; }

  /* Steps list */
  .steps {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 9px;
    padding: 7px 11px;
    margin: 5px 0 7px 0;
    break-inside: avoid;
  }
  .step-row {
    display: flex;
    gap: 7px;
    align-items: flex-start;
    margin-bottom: 4px;
    font-size: 8.4pt;
    line-height: 1.4;
  }
  .step-row:last-child { margin-bottom: 0; }
  .step-dot {
    width: 16px; height: 16px;
    background: #1d63ab;
    color: #fff;
    font-size: 7.2pt;
    font-weight: 700;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }

  /* Callout boxes */
  .tip, .warn, .ok-box {
    border-radius: 8px;
    padding: 6px 10px;
    margin: 5px 0;
    font-size: 8.2pt;
    line-height: 1.4;
    break-inside: avoid;
  }
  .tip { background: #eff6ff; border: 1px solid #93c5fd; border-left: 4px solid #1d63ab; color: #1e3a8a; }
  .warn { background: #fffbeb; border: 1px solid #fcd34d; border-left: 4px solid #d97706; color: #78350f; }
  .ok-box { background: #ecfdf5; border: 1px solid #6ee7b7; border-left: 4px solid #059669; color: #065f46; }

  /* Tables */
  table.clean {
    width: 100%;
    border-collapse: collapse;
    margin: 5px 0 7px 0;
    font-size: 8.1pt;
    line-height: 1.38;
    break-inside: avoid;
  }
  table.clean th {
    background: #0f294a;
    color: #fff;
    text-align: left;
    padding: 4.5px 7px;
    font-weight: 700;
    border: 1px solid #0f294a;
  }
  table.clean td {
    padding: 4.5px 7px;
    border: 1px solid #cbd5e1;
    vertical-align: top;
  }
  table.clean tr:nth-child(even) td { background: #f8fafc; }

  /* Visual UI Mockups */
  .shot-box {
    border: 1.5px solid #cbd5e1;
    border-radius: 9px;
    padding: 5px;
    background: #f1f5f9;
    margin: 5px 0 7px 0;
    break-inside: avoid;
  }
  .shot-box img {
    max-width: 100%;
    max-height: 68mm;
    width: auto;
    height: auto;
    margin: 0 auto;
    border-radius: 6px;
    display: block;
    border: 1px solid #e2e8f0;
  }
  .shot-cap {
    font-size: 7.5pt;
    color: #334155;
    font-weight: 700;
    text-align: center;
    margin-top: 3px;
  }

  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 8px 0;
    break-inside: avoid;
  }
  .card {
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    padding: 10px 12px;
    background: #ffffff;
  }
  .card h4 {
    font-size: 9.8pt;
    font-weight: 700;
    color: #0f294a;
    margin-bottom: 5px;
    border-bottom: 1px dashed #cbd5e1;
    padding-bottom: 3px;
  }
  .badge {
    display: inline-block;
    padding: 1px 7px;
    border-radius: 999px;
    font-size: 7.6pt;
    font-weight: 700;
    vertical-align: middle;
  }
  .b-blue { background: #dbeafe; color: #1e40af; }
  .b-green { background: #d1fae5; color: #065f46; }
  .b-amber { background: #fef3c7; color: #92400e; }
  .b-red { background: #fee2e2; color: #991b1b; }
  .b-purple { background: #ede9fe; color: #5b21b6; }
  .b-slate { background: #e2e8f0; color: #334155; }

  /* Mock UI panels */
  .mockup {
    border: 1.5px solid #94a3b8;
    border-radius: 12px;
    overflow: hidden;
    margin: 8px 0 10px 0;
    background: #fff;
    break-inside: avoid;
    box-shadow: 0 4px 12px rgba(15,23,42,0.06);
  }
  .mockup-bar {
    background: #0f172a;
    color: #e2e8f0;
    padding: 5px 12px;
    font-size: 7.8pt;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .mockup-dots { display: inline-flex; gap: 4px; }
  .mockup-dots i { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
  .mockup-body { padding: 10px 12px; font-size: 8.6pt; }

  .sidebar-map {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
  }
  .sb-item {
    background: #1e293b;
    color: #f1f5f9;
    padding: 6px 9px;
    border-radius: 7px;
    font-size: 8pt;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .sb-item.active { background: #2563eb; }
  .sb-item b { color: #93c5fd; font-size: 7.5pt; }
  .sb-item.active b { color: #fde68a; }

  .kpi-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .kpi {
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    padding: 8px 10px;
    background: #f8fafc;
  }
  .kpi small { font-size: 7.5pt; color: #64748b; display: block; }
  .kpi strong { font-size: 12pt; color: #0f294a; display: block; margin-top: 2px; }

  .flow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin: 8px 0;
    break-inside: avoid;
  }
  .flow-step {
    flex: 1;
    border: 1.5px solid #1d63ab;
    background: #eff6ff;
    border-radius: 9px;
    padding: 8px 7px;
    text-align: center;
    font-size: 8.2pt;
    font-weight: 700;
    color: #0f294a;
  }
  .flow-step.green { border-color: #059669; background: #ecfdf5; color: #065f46; }
  .flow-step.amber { border-color: #d97706; background: #fffbeb; color: #78350f; }
  .flow-arrow { font-size: 14pt; font-weight: 700; color: #1d63ab; flex-shrink: 0; }

  code {
    font-family: 'Liberation Mono', 'DejaVu Sans Mono', monospace;
    background: #e2e8f0;
    padding: 1px 4px;
    border-radius: 4px;
    font-size: 8.3pt;
    color: #0f172a;
  }

  .check-list {
    list-style: none;
    padding: 0;
  }
  .check-list li {
    padding: 4px 0 4px 20px;
    position: relative;
    font-size: 9pt;
    border-bottom: 1px dotted #e2e8f0;
  }
  .check-list li::before {
    content: "☑";
    position: absolute; left: 0; top: 3px;
    color: #059669; font-weight: 700;
  }
</style>
</head>
<body>

<!-- ==================== PAGE 1: COVER ==================== -->
<div class="cover">
  <div class="cover-top">
    <div class="logo-badge">
      ${logoColor ? `<img src="${logoColor}" alt="Veera Computers Logo" />` : ''}
      <div class="logo-badge-text">
        <strong>Veera Computers</strong>
        <span>Computer Hardware &amp; Software Service</span>
      </div>
    </div>
    <span class="cover-pill">आधिकारिक एडमिन गाइड • 2027</span>
  </div>

  <div class="cover-center">
    <span class="cover-kicker">सम्पूर्ण हिंदी ट्यूटोरियल (चित्रों सहित)</span>
    <h1 class="cover-title">एडमिन पैनल के सभी<br/>फ़ीचर्स की उपयोग गाइड</h1>
    <p class="cover-sub">
      वेबसाइट <strong>veerait.com</strong> के एडमिन पैनल (<code>/70733admin</code>) के हर बटन, सेटिंग और विकल्प का
      आसान हिंदी में स्टेप-बाय-स्टेप प्रशिक्षण — डैशबोर्ड, ऑर्डर्स, सॉफ्टवेयर कीज़, Super Saver Combo डबल-की,
      CB &amp; Discount Sheet, Razorpay, WhatsApp ऑटोमेशन, B2B डीलर्स और MySQL बैकअप सहित।
    </p>
    <div class="cover-highlights">
      <div class="ch-card"><strong>14 एडमिन मॉड्यूल्स की पूरी जानकारी</strong>प्रत्येक टैब के हर बटन का स्पष्ट उपयोग</div>
      <div class="ch-card"><strong>Combo Double-Key + WhatsApp</strong>2 कीज़ एक साथ ग्राहक को WhatsApp पर भेजने की विधि</div>
      <div class="ch-card"><strong>CB शीट &amp; Wallet Discount नियम</strong>Cap ₹100 / Flat / Per Key व Bulk Tiers की पूरी गणित</div>
      <div class="ch-card"><strong>GST बिल &amp; MySQL बैकअप</strong>B&amp;W लोगो वाला बिल और सुरक्षित डेटा बैकअप</div>
    </div>
  </div>

  ${imgCbSheet ? `
  <div class="cover-preview">
    <img src="${imgCbSheet}" alt="Veera Computers Admin Panel CB Sheet" />
    <div class="cover-preview-cap">लाइव एडमिन पैनल दृश्य — B2B Partners → CB &amp; Discount Sheet (veerait.com/70733admin)</div>
  </div>` : ''}

  <div class="cover-footer">
    <span>🌐 वेबसाइट: <strong>https://veerait.com</strong> &nbsp;|&nbsp; एडमिन URL: <strong>veerait.com/70733admin</strong></span>
    <span>📍 जालना, महाराष्ट्र - 431203</span>
  </div>
</div>

<!-- ==================== PAGE 2: TOC & LOGIN + SIDEBAR ==================== -->
<div class="section-header first">
  <div class="sec-num">★</div>
  <div class="sec-title">
    <h2>विषय-सूची (Table of Contents)</h2>
    <small>जिस विषय के बारे में जानना हो, सीधे उस सेक्शन नंबर पर जाएं</small>
  </div>
</div>

<div class="toc-grid">
  <div class="toc-item"><div class="toc-num">1</div><div><strong>लॉगिन और सुरक्षा नियम</strong><span>एडमिन पैनल कैसे खोलें (/70733admin)</span></div></div>
  <div class="toc-item"><div class="toc-num">2</div><div><strong>Dashboard (डैशबोर्ड)</strong><span>आज की बिक्री, रेवेन्यू और स्टॉक अलर्ट</span></div></div>
  <div class="toc-item"><div class="toc-num">3</div><div><strong>Orders (ऑर्डर्स)</strong><span>ऑर्डर स्टेटस, GST बिल, WhatsApp री-सेंड</span></div></div>
  <div class="toc-item"><div class="toc-num">4</div><div><strong>Customers (ग्राहक सूची)</strong><span>ग्राहक जानकारी, ऑर्डर हिस्ट्री, Excel</span></div></div>
  <div class="toc-item"><div class="toc-num">5</div><div><strong>Products (प्रोडक्ट्स)</strong><span>नया प्रोडक्ट, कीमत, Bulk Tiers, इमेज</span></div></div>
  <div class="toc-item"><div class="toc-num">6</div><div><strong>Categories (कैटेगरी)</strong><span>ब्रांड व प्रोडक्ट कैटेगरी मैनेजमेंट</span></div></div>
  <div class="toc-item"><div class="toc-num">7</div><div><strong>Software Keys &amp; Combo 2-Key</strong><span>सिंगल, कॉम्बो डबल-की, CSV/Excel अपलोड</span></div></div>
  <div class="toc-item"><div class="toc-num">8</div><div><strong>Coupons (कूपन कोड)</strong><span>डिस्काउंट कूपन बनाना और कंट्रोल करना</span></div></div>
  <div class="toc-item"><div class="toc-num">9</div><div><strong>Payments (Razorpay)</strong><span>Live/Test मोड, Key ID और Secret</span></div></div>
  <div class="toc-item"><div class="toc-num">10</div><div><strong>Banners (बैनर स्लाइडर)</strong><span>होमपेज पर ऑफ़र बैनर बदलना</span></div></div>
  <div class="toc-item"><div class="toc-num">11</div><div><strong>Notifications (WhatsApp &amp; Email)</strong><span>Cloud API, टेम्पलेट, SMTP बिल ईमेल</span></div></div>
  <div class="toc-item"><div class="toc-num">12</div><div><strong>Reports &amp; Webhook Logs</strong><span>सेल्स रिपोर्ट, GST Excel और पेमेंट ऑडिट</span></div></div>
  <div class="toc-item"><div class="toc-num">13</div><div><strong>B2B Partners &amp; CB Sheet</strong><span>Cap ₹100 / Flat / Per Key, डीलर वॉलेट</span></div></div>
  <div class="toc-item"><div class="toc-num">14</div><div><strong>Settings, MySQL &amp; B&amp;W बिल</strong><span>बैकअप, सिंक, ऑर्डर समरी नियम, चेकलिस्ट</span></div></div>
</div>

<!-- SECTION 1 -->
<div class="section-header">
  <div class="sec-num">1</div>
  <div class="sec-title">
    <h2>एडमिन पैनल लॉगिन और सुरक्षा नियम</h2>
    <small>URL: https://veerait.com/70733admin (गुप्त एडमिन लिंक)</small>
  </div>
</div>

<div class="steps">
  <div class="step-row"><div class="step-dot">1</div><div>ब्राउज़र (Chrome/Edge) खोलें और एड्रेस बार में टाइप करें: <code>https://veerait.com/70733admin</code></div></div>
  <div class="step-row"><div class="step-dot">2</div><div>अपना पंजीकृत <strong>एडमिन ईमेल ID</strong> और <strong>पासवर्ड</strong> दर्ज करके <strong>Sign In</strong> बटन दबाएं।</div></div>
  <div class="step-row"><div class="step-dot">3</div><div>सुरक्षा के लिए पब्लिक वेबसाइट पर कोई "Admin" बटन नहीं है — इसलिए इस URL को केवल बुकमार्क करके अपने पास रखें।</div></div>
  <div class="step-row"><div class="step-dot">4</div><div>काम पूरा होने के बाद नीचे बाईं ओर लाल <strong>Logout Admin</strong> बटन दबाकर सुरक्षित रूप से लॉगआउट करें।</div></div>
</div>

<div class="mockup">
  <div class="mockup-bar">
    <span><span class="mockup-dots"><i style="background:#ef4444"></i><i style="background:#f59e0b"></i><i style="background:#22c55e"></i></span> &nbsp; veerait.com/70733admin — बायां साइडबार मेन्यू (सभी 14 सेक्शन)</span>
    <span>Admin Console</span>
  </div>
  <div class="mockup-body" style="background:#0f172a;">
    <div class="sidebar-map">
      <div class="sb-item active"><b>01</b> Dashboard</div>
      <div class="sb-item"><b>02</b> Orders</div>
      <div class="sb-item"><b>03</b> Customers</div>
      <div class="sb-item"><b>04</b> Products</div>
      <div class="sb-item"><b>05</b> Categories</div>
      <div class="sb-item"><b>06</b> Software Keys</div>
      <div class="sb-item"><b>07</b> Coupons</div>
      <div class="sb-item"><b>08</b> Payments</div>
      <div class="sb-item"><b>09</b> Banners</div>
      <div class="sb-item"><b>10</b> Notifications (WhatsApp)</div>
      <div class="sb-item"><b>11</b> Reports</div>
      <div class="sb-item"><b>12</b> Webhook Logs</div>
      <div class="sb-item"><b>13</b> B2B Partners</div>
      <div class="sb-item"><b>14</b> Settings</div>
      <div class="sb-item" style="background:#7f1d1d;"><b>⏻</b> Logout Admin</div>
    </div>
  </div>
</div>

<!-- SECTION 2 -->
<div class="section-header">
  <div class="sec-num">2</div>
  <div class="sec-title">
    <h2>Dashboard (डैशबोर्ड ओवरव्यू)</h2>
    <small>एक नज़र में पूरे बिज़नेस की स्थिति देखें</small>
  </div>
</div>

<p>लॉगिन करते ही सबसे पहले <strong>Dashboard</strong> खुलता है। यहाँ आपको लाइव बिक्री, कुल ऑर्डर्स, सक्रिय ग्राहक और कम स्टॉक वाले सॉफ्टवेयर की चेतावनी मिलती है।</p>

<div class="mockup">
  <div class="mockup-bar"><span>Dashboard Metrics Overview — उदाहरण दृश्य</span><span>Live Sync</span></div>
  <div class="mockup-body">
    <div class="kpi-row">
      <div class="kpi"><small>कुल बिक्री (Revenue)</small><strong>₹1,48,250</strong></div>
      <div class="kpi"><small>सफल ऑर्डर्स (Paid)</small><strong>142</strong></div>
      <div class="kpi"><small>कुल ग्राहक / डीलर</small><strong>318</strong></div>
      <div class="kpi" style="background:#fffbeb;border-color:#fcd34d;"><small>उपलब्ध सॉफ्टवेयर कीज़</small><strong style="color:#b45309;">Check Alert</strong></div>
    </div>
  </div>
</div>

<div class="tip">
  <strong>📌 काम की टिप:</strong> हर सुबह सबसे पहले <strong>Dashboard</strong> पर देखें कि किसी लोकप्रिय सॉफ्टवेयर (जैसे Windows 11 Pro, MS Office या Super Saver Combo) की कीज़ खत्म तो नहीं हुई हैं।
</div>

<!-- ==================== PAGE 3: ORDERS & CUSTOMERS ==================== -->
<div class="page-break"></div>

<div class="section-header first">
  <div class="sec-num">3</div>
  <div class="sec-title">
    <h2>Orders (ऑर्डर्स मैनेजमेंट)</h2>
    <small>सभी ऑर्डर्स की जांच, GST बिल, डिलीवरी और WhatsApp/Email री-सेंड</small>
  </div>
</div>

<p>इस सेक्शन में वेबसाइट से आने वाले सभी ऑर्डर्स (ग्राहक एवं B2B डीलर) दिखाई देते हैं। केवल <strong>Paid</strong> ऑर्डर्स को ही असली बिक्री माना जाता है और उन्हीं का GST बिल बनता है।</p>

<table class="clean">
  <thead>
    <tr><th style="width:22%;">स्टेटस / बटन</th><th style="width:25%;">अर्थ (मतलब)</th><th>एडमिन को क्या करना है</th></tr>
  </thead>
  <tbody>
    <tr><td><span class="badge b-green">PAID</span></td><td>पेमेंट सफलतापूर्वक मिल चुका है</td><td>सॉफ्टवेयर की अपने आप डिलीवर हो जाती है; हार्डवेयर हो तो कूरियर से भेजकर ट्रैकिंग ID डालें।</td></tr>
    <tr><td><span class="badge b-amber">PENDING</span></td><td>पेमेंट अभी प्रक्रिया में है</td><td>जल्दबाज़ी में की न भेजें; पहले <strong>Webhook Logs</strong> या Razorpay डैशबोर्ड में जांचें।</td></tr>
    <tr><td><span class="badge b-red">FAILED / CANCEL</span></td><td>पेमेंट फेल या रद्द हुआ</td><td>सिस्टम स्वतः वॉलेट रिफंड करता है और इन ऑर्डर्स का GST बिल नहीं बनाता।</td></tr>
    <tr><td><span class="badge b-blue">Invoice / Print</span></td><td>GST टैक्स इनवॉइस</td><td>किसी भी Paid ऑर्डर का ब्लैक एंड व्हाइट लोगो वाला GST बिल देखें या PDF में प्रिंट करें।</td></tr>
    <tr><td><span class="badge b-purple">Resend Alerts</span></td><td>WhatsApp/Email दोबारा भेजें</td><td>अगर ग्राहक कहे कि की या बिल नहीं मिला, तो यहाँ से 1 क्लिक में फिर से भेजें।</td></tr>
  </tbody>
</table>

<div class="steps">
  <div class="step-row"><div class="step-dot">1</div><div>ऑर्डर खोजने के लिए ऊपर सर्च बॉक्स में <strong>ऑर्डर नंबर, ग्राहक का नाम, ईमेल या मोबाइल</strong> डालें।</div></div>
  <div class="step-row"><div class="step-dot">2</div><div>केवल आज, पिछले 7 दिन या इस महीने के ऑर्डर्स देखने के लिए <strong>Date Filter</strong> का उपयोग करें।</div></div>
  <div class="step-row"><div class="step-dot">3</div><div>हार्डवेयर ऑर्डर पर <strong>Shipping Status</strong> को <code>Processing → Shipped → Out for Delivery → Delivered</code> में अपडेट करें।</div></div>
</div>

<!-- SECTION 4 -->
<div class="section-header">
  <div class="sec-num">4</div>
  <div class="sec-title">
    <h2>Customers (ग्राहक सूची)</h2>
    <small>पंजीकृत ग्राहक, खरीद इतिहास और Excel डाउनलोड</small>
  </div>
</div>

<div class="two-col">
  <div class="card">
    <h4>ग्राहक डेटा कैसे देखें?</h4>
    <p>हर ग्राहक का नाम, ईमेल, मोबाइल नंबर, GSTIN (अगर दिया हो), कुल ऑर्डर्स और कुल खर्च एक ही टेबल में दिखता है।</p>
    <p>सर्च बॉक्स में मोबाइल या ईमेल लिखकर किसी भी पुराने ग्राहक का रिकॉर्ड तुरंत खोज सकते हैं।</p>
  </div>
  <div class="card">
    <h4>Excel एक्सपोर्ट उपयोग</h4>
    <p>ऊपर दिए <strong>Export Excel</strong> बटन से सभी ग्राहकों की सूची <code>.xlsx</code> फ़ाइल में डाउनलोड करें — इसका उपयोग ऑफ़र मैसेज और अकाउंटिंग के लिए कर सकते हैं।</p>
  </div>
</div>

<!-- SECTION 5 -->
<div class="section-header">
  <div class="sec-num">5</div>
  <div class="sec-title">
    <h2>Products (प्रोडक्ट्स मैनेजमेंट)</h2>
    <small>नया सॉफ्टवेयर/हार्डवेयर जोड़ें, MRP, Offer Price और Bulk Tiers सेट करें</small>
  </div>
</div>

<div class="steps">
  <div class="step-row"><div class="step-dot">1</div><div>नया प्रोडक्ट जोड़ने के लिए <strong>+ Add Product</strong> दबाएं और कैटेगरी चुनें: <code>Software</code> (डिजिटल की) या <code>Hardware</code> (फिजिकल सामान)।</div></div>
  <div class="step-row"><div class="step-dot">2</div><div><strong>MRP (Original Price)</strong> और <strong>Offer Price (Selling Price)</strong> भरें। वेबसाइट पर डिस्काउंट प्रतिशत स्वतः दिखेगा।</div></div>
  <div class="step-row"><div class="step-dot">3</div><div><strong>Bulk Tiers (Qty के अनुसार कीमत):</strong> जैसे <code>1 Unit = ₹1099</code>, <code>5 Units = ₹1049</code>, <code>10 Units = ₹999</code> सेट करें। ऑर्डर समरी स्वतः इसी qty कीमत से गणना करती है।</div></div>
  <div class="step-row"><div class="step-dot">4</div><div><strong>Image Upload</strong> से प्रोडक्ट बॉक्स की साफ़ फोटो अपलोड करें, फीचर्स व डिस्क्रिप्शन लिखें और <strong>Save Product</strong> दबाएं।</div></div>
</div>

<div class="warn">
  <strong>⚠ ज़रूरी ध्यान दें:</strong> किसी प्रोडक्ट को डिलीट करने से पहले जांच लें कि उसके ऑर्डर्स चल रहे हैं या नहीं। कीमत और CB (Cash Back) एक साथ कई प्रोडक्ट्स में बदलने के लिए <strong>B2B Partners → CB &amp; Discount Sheet</strong> (एक्सेल जैसा ग्रिड) अधिक तेज़ और आसान है।
</div>

<!-- SECTION 6 -->
<div class="section-header">
  <div class="sec-num">6</div>
  <div class="sec-title">
    <h2>Categories (कैटेगरी मैनेजमेंट)</h2>
    <small>वेबसाइट पर दिखने वाले ब्रांड और प्रोडक्ट सेक्शन व्यवस्थित करें</small>
  </div>
</div>

<p>यहाँ से आप ब्रांड/कैटेगरी (जैसे <em>Windows, MS Office, Quick Heal, K7 Keys, NPAV, Super Saver Combo, MS Visio</em>) जोड़, संपादित या बंद कर सकते हैं। नई कैटेगरी बनाते ही वह वेबसाइट के होमपेज और फ़िल्टर ड्रॉपडाउन में दिखने लगती है।</p>

<!-- ==================== PAGE 4: SOFTWARE KEYS & COMBO 2-KEY ==================== -->
<div class="page-break"></div>

<div class="section-header first">
  <div class="sec-num">7</div>
  <div class="sec-title">
    <h2>Software Keys &amp; Super Saver Combo (2 Keys सिस्टम)</h2>
    <small>सिंगल की, कॉम्बो डबल-की, CSV/Excel बल्क अपलोड और स्टॉक सुरक्षा</small>
  </div>
</div>

<p>यह एडमिन पैनल का <strong>सबसे महत्वपूर्ण</strong> सेक्शन है। पेमेंट गेटवे खुलने से पहले सिस्टम जाँचता है कि इस टैब में पर्याप्त <strong>Available Keys</strong> हैं या नहीं — ताकि कोई ग्राहक बिना असली की के भुगतान न कर सके।</p>

<div class="two-col">
  <div class="card" style="background:#fef2f2;border-color:#fca5a5;">
    <h4 style="color:#991b1b;">यह एरर क्यों आता है? (Live उदाहरण)</h4>
    ${imgNoStock ? `<img src="${imgNoStock}" style="width:100%;border-radius:6px;border:1px solid #fecaca;margin-bottom:6px;" />` : ''}
    <p style="font-size:8.3pt;color:#7f1d1d;">अगर प्रोडक्ट में <strong>Stock: 100</strong> लिखा है लेकिन <strong>Software Keys</strong> टैब में <code>0 Available Keys</code> हैं, तो <strong>"No Stock: Genuine activation keys are not available"</strong> मैसेज आएगा। समाधान: नीचे बताए तरीके से असली कीज़ जोड़ें!</p>
  </div>
  <div class="card" style="background:#fffbeb;border-color:#fcd34d;">
    <h4 style="color:#92400e;">★ नया: Super Saver Combo (2 Keys)</h4>
    <p style="font-size:8.5pt;">Combo प्रोडक्ट (जैसे <em>K7 Total Security + Windows 10 Pro</em>) में <strong>दोनों कीज़ एक साथ 1 स्टॉक यूनिट</strong> के रूप में सेव होती हैं:</p>
    <div style="background:#fff;border:1px solid #f59e0b;border-radius:8px;padding:7px;margin:6px 0;font-size:8pt;">
      <div style="color:#92400e;font-weight:700;margin-bottom:4px;">[COMBO 2-KEY MODE] 2 Keys = 1 Unit</div>
      <div style="border:1px solid #fcd34d;padding:4px 6px;border-radius:5px;margin-bottom:4px;font-family:monospace;font-size:7.5pt;">Key 1 (K7 Total Security): K7PRO-XXXXX-YYYYY</div>
      <div style="border:1px solid #fcd34d;padding:4px 6px;border-radius:5px;font-family:monospace;font-size:7.5pt;">Key 2 (Windows 10 Pro): W269N-XXXXX-YYYYY</div>
      <div style="background:#ecfdf5;border:1px solid #6ee7b7;padding:4px 6px;border-radius:5px;margin-top:5px;color:#065f46;font-size:7.4pt;">
        <strong>WhatsApp पर एक साथ जाएगी:</strong><br/>
        Key 1 (K7 Total Security): K7PRO-... | Key 2 (Windows 10 Pro): W269N-...
      </div>
    </div>
  </div>
</div>

<h3 class="sub">कीज़ जोड़ने के सभी 4 तरीके (Add License Keys के 4 टैब)</h3>

<table class="clean">
  <thead>
    <tr><th style="width:19%;">टैब का नाम</th><th style="width:28%;">कब उपयोग करें</th><th>कैसे काम करता है (स्टेप्स)</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><span class="badge b-blue">Single Key</span></td>
      <td>1 की या 1 कॉम्बो जोड़ी डालनी हो</td>
      <td>प्रोडक्ट चुनें → सामान्य सॉफ्टवेयर के लिए 1 बॉक्स, और <strong>Combo प्रोडक्ट चुनते ही स्वतः 2 बॉक्स (Key 1 &amp; Key 2)</strong> खुल जाते हैं → <strong>Save</strong> दबाएं।</td>
    </tr>
    <tr>
      <td><span class="badge b-amber">Combo (2 Keys)</span></td>
      <td>कॉम्बो की बहुत सारी डबल कीज़ एक साथ डालनी हों</td>
      <td>Combo प्रोडक्ट चुनें → बाएं बॉक्स में सभी <strong>Key 1</strong> और दाएं बॉक्स में बराबर संख्या की <strong>Key 2</strong> (या Box 1 में <code>KEY1 | KEY2</code>) पेस्ट करें → <strong>Save Combo Pairs</strong> दबाएं।</td>
    </tr>
    <tr>
      <td><span class="badge b-slate">CSV</span></td>
      <td>कॉमा से अलग या लाइन-बाय-लाइन बहुत सी कीज़</td>
      <td>डिफ़ॉल्ट प्रोडक्ट चुनें → कीज़ पेस्ट करें या <code>.csv/.txt</code> फ़ाइल अपलोड करें → प्रीव्यू देखकर <strong>Commit &amp; Save All Keys</strong> दबाएं।</td>
    </tr>
    <tr>
      <td><span class="badge b-green">Excel</span></td>
      <td>पूरे कैटलॉग की सैकड़ों कीज़ एक बार में</td>
      <td>ऊपर हरा <strong>Sample Excel</strong> बटन दबाएं → डाउनलोड फ़ाइल में <code>License Key</code> कॉलम भरें → वापस अपलोड करते ही सब Hostinger MySQL में सेव!</td>
    </tr>
  </tbody>
</table>

<h3 class="sub">दाईं ओर का लेजर (Database Query Ledger &amp; Alerts)</h3>
<div class="steps">
  <div class="step-row"><div class="step-dot">1</div><div><strong>All / Available / Sold Keys:</strong> उपलब्ध और बिकी हुई सभी कीज़ देखें। कॉम्बो कीज़ पर पीला <code>COMBO 2-KEY</code> बैज दिखता है और दोनों कीज़ अलग-अलग लाइन में पढ़ी जा सकती हैं।</div></div>
  <div class="step-row"><div class="step-dot">2</div><div><strong>Customer Assigned:</strong> ग्राहक का ईमेल या ऑर्डर नंबर डालकर जांचें कि किस ग्राहक को कौन-सी की दी गई थी।</div></div>
  <div class="step-row"><div class="step-dot">3</div><div><strong>Key History:</strong> कौन-सी की कब जोड़ी, बदली या डिलीट हुई — पूरा ऑडिट लॉग सुरक्षित रहता है।</div></div>
  <div class="step-row"><div class="step-dot">4</div><div><strong>Check DB / Download Hostinger SQL / Sync All to MySQL:</strong> ऊपर के बटन से Hostinger MySQL कनेक्शन जाँचें और पूरा डेटा एक क्लिक में सिंक करें।</div></div>
</div>

<!-- ==================== PAGE 5: COUPONS, PAYMENTS, BANNERS ==================== -->
<div class="page-break"></div>

<div class="section-header first">
  <div class="sec-num">8</div>
  <div class="sec-title">
    <h2>Coupons (प्रोमो कूपन कोड)</h2>
    <small>त्योहारों और खास ग्राहकों के लिए डिस्काउंट कोड बनाएं</small>
  </div>
</div>

<div class="steps">
  <div class="step-row"><div class="step-dot">1</div><div>कूपन कोड लिखें (जैसे <code>DIWALI10</code> या <code>SAVE50</code>) — बड़े अक्षरों में और बिना स्पेस के।</div></div>
  <div class="step-row"><div class="step-dot">2</div><div>प्रकार चुनें: <strong>Percentage (%)</strong> जैसे 10% छूट या <strong>Flat Amount (₹)</strong> जैसे ₹50 छूट।</div></div>
  <div class="step-row"><div class="step-dot">3</div><div><strong>Minimum Spend</strong> सेट करें (जैसे ₹500 से ऊपर ऑर्डर पर ही लागू हो) और एक्टिव/इनएक्टिव टॉगल से कंट्रोल करें।</div></div>
</div>

<!-- SECTION 9 -->
<div class="section-header">
  <div class="sec-num">9</div>
  <div class="sec-title">
    <h2>Payments (Razorpay पेमेंट गेटवे)</h2>
    <small>ग्राहक से UPI, कार्ड और नेटबैंकिंग पेमेंट लेने की सेटिंग</small>
  </div>
</div>

<div class="two-col">
  <div class="card">
    <h4>Live Mode vs Test Mode</h4>
    <p><span class="badge b-green">LIVE MODE</span> असली ग्राहकों से असली पैसा लेने के लिए — इसमें <code>rzp_live_xxxxxxxx</code> वाली Key ID लगती है।</p>
    <p style="margin-top:5px;"><span class="badge b-amber">TEST MODE</span> केवल टेस्टिंग के लिए — इसमें <code>rzp_test_xxxxxxxx</code> लगती है।</p>
  </div>
  <div class="card">
    <h4>सेटिंग सेव करने के नियम</h4>
    <p>Razorpay डैशबोर्ड से <strong>Key ID</strong> और <strong>Key Secret</strong> कॉपी करके यहाँ डालें और <strong>Save Settings</strong> दबाएं।</p>
    <p style="color:#991b1b;font-size:8.3pt;margin-top:4px;"><strong>चेतावनी:</strong> Secret Key कभी किसी को WhatsApp या फोटो में शेयर न करें।</p>
  </div>
</div>

<!-- SECTION 10 -->
<div class="section-header">
  <div class="sec-num">10</div>
  <div class="sec-title">
    <h2>Banners (होमपेज स्लाइडर बैनर)</h2>
    <small>वेबसाइट के सबसे ऊपर चलने वाले प्रचार बैनर प्रबंधित करें</small>
  </div>
</div>

<p>नए ऑफ़र (जैसे <em>Super Saver Combo Sale</em>, <em>Windows 11 + Office Deal</em>) को प्रमोट करने के लिए बैनर इमेज अपलोड करें, शीर्षक और बटन लिंक डालें, और Active बटन से ऑन/ऑफ करें। बैनर के लिए चौड़ा (16:9) साफ़ डिज़ाइन सबसे अच्छा दिखता है।</p>

<!-- SECTION 11 -->
<div class="section-header">
  <div class="sec-num">11</div>
  <div class="sec-title">
    <h2>Notifications (WhatsApp Cloud API &amp; SMTP ईमेल)</h2>
    <small>ऑर्डर होते ही ग्राहक और मालिक को ऑटोमैटिक मैसेज और बिल भेजना</small>
  </div>
</div>

<div class="flow">
  <div class="flow-step">ग्राहक Razorpay से<br/>पेमेंट पूरा करता है</div>
  <div class="flow-arrow">➜</div>
  <div class="flow-step green">असली Key या Combo<br/>2-Key अलॉट होती है</div>
  <div class="flow-arrow">➜</div>
  <div class="flow-step amber">ग्राहक को WhatsApp पर<br/>Keys + Email पर GST बिल</div>
  <div class="flow-arrow">➜</div>
  <div class="flow-step">एडमिन को भी WhatsApp<br/>ऑर्डर अलर्ट मिलता है</div>
</div>

<table class="clean">
  <thead>
    <tr><th style="width:28%;">विकल्प</th><th>विवरण व उपयोग</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>WhatsApp API Token &amp; Phone Number ID</strong></td><td>Meta Business Cloud API से प्राप्त विवरण डालकर ऑटोमैटिक WhatsApp डिलीवरी चालू करें।</td></tr>
    <tr><td><strong>Owner Alert Numbers (2 नंबर)</strong></td><td>दोनों मालिक/स्टाफ मोबाइल नंबर डालें जिन पर हर नए ऑर्डर की सूचना तुरंत जाएगी।</td></tr>
    <tr><td><strong>Template Names</strong></td><td><code>order_confirmation</code>, <code>license_key_delivery</code>, <code>payment_failed</code>, <code>shipping_update</code> आदि टेम्पलेट नाम Meta से मैच होने चाहिए।</td></tr>
    <tr><td><strong>SMTP Email Settings</strong></td><td>Host, Port, Username, Password भरें ताकि हर Paid ऑर्डर पर B&amp;W लोगो वाला GST बिल ग्राहक की ईमेल पर स्वतः जाए।</td></tr>
    <tr><td><strong>Test Trigger &amp; Logs</strong></td><td>सेटिंग के बाद नीचे <strong>Send Test</strong> बटन दबाकर जांचें कि WhatsApp और Email सही पहुंच रहा है या नहीं।</td></tr>
  </tbody>
</table>

<!-- ==================== PAGE 6: REPORTS, WEBHOOKS & CB SHEET ==================== -->
<div class="page-break"></div>

<div class="section-header first">
  <div class="sec-num">12</div>
  <div class="sec-title">
    <h2>Reports &amp; Webhook Logs (रिपोर्ट्स और पेमेंट ऑडिट)</h2>
    <small>CA/अकाउंटिंग के लिए Excel रिपोर्ट और Razorpay की तकनीकी जांच</small>
  </div>
</div>

<div class="two-col">
  <div class="card">
    <h4>Reports (रिपोर्ट्स)</h4>
    <p>तारीख के फ़िल्टर (<code>All Dates / Today / Last 7 Days / This Month / Last Month</code>) से बिक्री का पूरा हिसाब देखें।</p>
    <p><strong>Export Sales Excel</strong> बटन से GST, HSN कोड, डिस्काउंट, टैक्स योग्य राशि और कुल भुगतान वाली <code>.xlsx</code> शीट सीधे CA को भेजने के लिए डाउनलोड करें।</p>
  </div>
  <div class="card">
    <h4>Webhook Logs (ऑडिट लॉग्स)</h4>
    <p>यदि किसी ग्राहक के पैसे कट गए हों पर ऑर्डर न दिखे, तो यहाँ Razorpay से आए हर <code>payment.captured</code> या <code>payment.failed</code> सिग्नल की समय-सहित जाँच करें।</p>
    <p>यह टैब पेमेंट विवाद हल करने में सबसे ज़्यादा काम आता है।</p>
  </div>
</div>

<!-- SECTION 13 -->
<div class="section-header">
  <div class="sec-num">13</div>
  <div class="sec-title">
    <h2>B2B Partners — CB &amp; Discount Sheet (सबसे ज़रूरी)</h2>
    <small>एक एक्सेल जैसी शीट से सभी 118+ प्रोडक्ट्स की कीमत, CB Mode, Bulk Tiers और डीलर वॉलेट नियंत्रित करें</small>
  </div>
</div>

${imgCbSheet ? `
<div class="shot-box">
  <img src="${imgCbSheet}" alt="CB and Discount Sheet Live View" />
  <div class="shot-cap">चित्र: B2B Partners → CB &amp; Discount Sheet (किसी भी कॉलम की बॉर्डर खींचकर चौड़ाई बदलें, एडिट के बाद "SAVE TO LIVE SQL" दबाना ज़रूरी है!)</div>
</div>` : ''}

<h3 class="sub">CB Mode के तीनों नियमों को आसान उदाहरण से समझें</h3>

<table class="clean">
  <thead>
    <tr><th style="width:18%;">CB Mode</th><th style="width:32%;">नियम (Rule)</th><th>उदाहरण (यदि CB Amt = ₹40 या ₹100)</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><span class="badge b-amber">Cap ₹100</span></td>
      <td><code>CB × Qty ≤ ₹100</code> हो तो <strong>Per Key</strong>; और ₹100 से ऊपर जाते ही <strong>Flat ₹100</strong></td>
      <td>CB ₹40 × 1 Key = <strong>₹40</strong> | × 2 = <strong>₹80</strong><br/>CB ₹40 × 3 Key = <strong>₹100</strong> (120 नहीं!) | × 4 = <strong>₹100</strong> | × 5 = <strong>₹100</strong></td>
    </tr>
    <tr>
      <td><span class="badge b-purple">Flat</span></td>
      <td>Qty कितनी भी हो, हमेशा एक बार <strong>CB Amt</strong></td>
      <td>CB ₹100 × 1 Key = <strong>₹100</strong> | × 5 Keys = <strong>₹100</strong> | × 10 Keys = <strong>₹100</strong></td>
    </tr>
    <tr>
      <td><span class="badge b-green">Per Key</span></td>
      <td>हमेशा <strong>CB Amt × Qty</strong> (कोई ₹100 सीमा नहीं)</td>
      <td>CB ₹50 × 1 Key = <strong>₹50</strong> | × 3 Keys = <strong>₹150</strong> | × 5 Keys = <strong>₹250</strong></td>
    </tr>
  </tbody>
</table>

<div class="steps">
  <div class="step-row"><div class="step-dot">1</div><div><strong>MRP / Offer / Disc %:</strong> सीधे सेल में क्लिक करके कीमत बदलें। <code>Disc %</code> बदलने पर Offer Price स्वतः गणना हो जाता है।</div></div>
  <div class="step-row"><div class="step-dot">2</div><div><strong>Bulk Tiers कॉलम:</strong> किसी भी प्रोडक्ट के Bulk Tiers बटन पर क्लिक करके Qty के अनुसार विशेष दर (जैसे <code>1U:₹1099 | 5U:₹1049 | 10U:₹999</code>) सेट करें।</div></div>
  <div class="step-row"><div class="step-dot">3</div><div><strong>SAVE TO LIVE SQL बटन:</strong> बदलाव करने पर दाएं ऊपर बैंगनी बटन सक्रिय हो जाता है। इसे दबाते ही सभी बदलाव <strong>Hostinger MySQL</strong> में स्थायी रूप से सेव हो जाते हैं।</div></div>
  <div class="step-row"><div class="step-dot">4</div><div><strong>डीलर प्रबंधन &amp; वॉलेट:</strong> इसी टैब में नए B2B डीलरों को Approve/Suspend करें, उनका Prepaid Wallet रिचार्ज जोड़ें और Withdrawal (निकासी) अनुरोधों को पूरा करें।</div></div>
</div>

<!-- ==================== PAGE 7: ORDER SUMMARY, B&W BILL, SETTINGS & CHECKLIST ==================== -->
<div class="page-break"></div>

<div class="section-header first">
  <div class="sec-num">14</div>
  <div class="sec-title">
    <h2>ऑर्डर समरी सिस्टम, B&amp;W GST बिल, Settings &amp; चेकलिस्ट</h2>
    <small>बिलिंग का सटीक गणित, MySQL बैकअप और दैनिक कार्य सूची</small>
  </div>
</div>

<div class="two-col">
  <div class="card">
    <h4>ऑर्डर समरी कैसे काम करती है?</h4>
    ${imgOrderSummary ? `<img src="${imgOrderSummary}" style="width:165px;margin:4px auto 8px auto;display:block;border-radius:10px;border:1px solid #cbd5e1;" />` : ''}
    <ul style="padding-left:15px;font-size:8.4pt;line-height:1.5;">
      <li><strong>Subtotal:</strong> CB Sheet के <strong>Qty Price (Bulk Tiers)</strong> से गणना होती है (Customer व Dealer दोनों के लिए समान)।</li>
      <li><strong>Wallet Discount:</strong> Admin CB Sheet के <code>CB Amt</code> + <code>CB Mode</code> से सीधा <strong>Subtotal से माइनस (- Rs.)</strong> होता है।</li>
      <li><strong>Razorpay पेमेंट के बाद:</strong> यही <strong>Wallet Discount</strong> ग्राहक/डीलर के <strong>Cash Back Wallet</strong> में स्वतः जमा (Credit) हो जाता है।</li>
    </ul>
  </div>
  <div class="card" style="text-align:center;">
    <h4>GST बिल पर आधिकारिक B&amp;W लोगो</h4>
    ${logoBw ? `<div style="border:1.5px solid #cbd5e1;border-radius:10px;padding:12px;background:#fff;margin:6px auto;display:inline-block;"><img src="${logoBw}" style="width:135px;height:auto;display:block;" /></div>` : ''}
    <p style="font-size:8.4pt;text-align:left;margin-top:6px;">
      पेमेंट सफल होने के बाद ग्राहक को मिलने वाले <strong>Printable/PDF बिल</strong> और <strong>Auto SMTP Email GST Invoice</strong> — दोनों में यह साफ़ <strong>Black &amp; White</strong> लोगो, GSTIN, HSN कोड (<code>997331</code> / <code>8471</code>), CGST/SGST या IGST और इनवॉइस नंबर स्वतः प्रिंट होता है।
    </p>
  </div>
</div>

<h3 class="sub">Settings (सेटिंग्स &amp; Hostinger MySQL बैकअप)</h3>
<table class="clean">
  <thead>
    <tr><th style="width:30%;">सेटिंग / बटन</th><th>इसका क्या उपयोग है</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Prepaid Wallet Discount (%)</strong></td><td>प्रीपेड बैलेंस रखने वाले ग्राहकों को अतिरिक्त छूट (जैसे 2%) चालू/बंद और नियंत्रित करें।</td></tr>
    <tr><td><strong>Check DB</strong></td><td>जांचें कि वेबसाइट लाइव Hostinger MySQL डेटाबेस से सही जुड़ी है या नहीं।</td></tr>
    <tr><td><strong>Download Hostinger SQL</strong></td><td>पूरे डेटाबेस (ऑर्डर्स, कीज़, ग्राहक, प्रोडक्ट्स) का सुरक्षित बैकअप फ़ाइल अपने कंप्यूटर में डाउनलोड करें।</td></tr>
    <tr><td><strong>Sync All to MySQL</strong></td><td>स्थानीय बदलावों को एक क्लिक में Hostinger MySQL में सुरक्षित सिंक करें।</td></tr>
  </tbody>
</table>

<h3 class="sub">दैनिक और साप्ताहिक एडमिन चेकलिस्ट</h3>
<div class="two-col">
  <div class="card" style="background:#f8fafc;">
    <h4>रोज़ाना करने वाले काम (Daily)</h4>
    <ul class="check-list">
      <li><strong>Dashboard</strong> खोलकर आज के ऑर्डर्स और रेवेन्यू देखें।</li>
      <li><strong>Orders</strong> में Paid ऑर्डर्स की पुष्टि करें; हार्डवेयर हो तो ट्रैकिंग ID डालें।</li>
      <li><strong>Software Keys</strong> में कम स्टॉक (खासकर Combo 2-Key) की कीज़ जोड़ें।</li>
      <li>नए <strong>B2B Dealers</strong> के रजिस्ट्रेशन व वॉलेट टॉप-अप जांचें।</li>
    </ul>
  </div>
  <div class="card" style="background:#f8fafc;">
    <h4>सप्ताह में एक बार (Weekly)</h4>
    <ul class="check-list">
      <li><strong>Reports</strong> से सेल्स व GST Excel डाउनलोड करके सुरक्षित रखें।</li>
      <li><strong>Download Hostinger SQL</strong> से पूरा डेटाबेस बैकअप लें।</li>
      <li><strong>CB &amp; Discount Sheet</strong> में कीमतें अपडेट करके <strong>SAVE TO LIVE SQL</strong> दबाएं।</li>
      <li><strong>Webhook Logs</strong> व WhatsApp लॉग्स में किसी फेल संदेश की जाँच करें।</li>
    </ul>
  </div>
</div>

<div class="ok-box" style="text-align:center;margin-top:12px;">
  <strong>✅ सहायता एवं तकनीकी जानकारी:</strong> किसी भी अपडेट के बाद वेबसाइट पर बदलाव देखने के लिए GitHub पर Push करके Hostinger में <strong>Redeploy</strong> करें।<br/>
  <strong>Veera Computers</strong> • P. No. 1-11-42, Krishna Mandir, Bansipura, Mama Chowk, Jalna, Maharashtra - 431203 • <strong>veerait.com</strong>
</div>

</body>
</html>`;

fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });
fs.writeFileSync(OUT_HTML, html, 'utf8');

const browser = await chromium.launch({
  executablePath: '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
  args: ['--no-sandbox', '--disable-setuid-sandbox']
});
try {
  const page = await browser.newPage();
  await page.goto('file://' + OUT_HTML, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: OUT_PDF,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true
  });
  const stat = fs.statSync(OUT_PDF);
  console.log('PDF generated successfully:', OUT_PDF, 'size:', Math.round(stat.size / 1024), 'KB');
} finally {
  await browser.close();
}
