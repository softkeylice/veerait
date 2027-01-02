import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import { parseComboKeyPair } from "../src/utils/comboKeys";

export interface SmtpTransportConfig {
  port: number;
  secure: boolean;
  options: {
    host: string;
    port: number;
    secure: boolean;
    auth: { user: string; pass: string };
    connectionTimeout: number;
    greetingTimeout: number;
    socketTimeout: number;
  };
}

/**
 * Resolves Nodemailer SMTP transport options.
 * Automatically picks SSL Port 465 for Hostinger (`smtp.hostinger.com`) when
 * SMTP_PORT is not explicitly overridden in environment variables.
 */
export function resolveSmtpTransportOptions(
  smtpHost: string,
  smtpUser: string,
  smtpPassword: string
): SmtpTransportConfig {
  const hostLower = String(smtpHost || "").toLowerCase().trim();
  const isHostinger = hostLower.includes("hostinger");
  const envPortRaw = process.env.SMTP_PORT || process.env.SMPT_PORT;
  const parsedEnvPort = envPortRaw ? parseInt(String(envPortRaw).trim(), 10) : NaN;
  const port = Number.isFinite(parsedEnvPort) && parsedEnvPort > 0
    ? parsedEnvPort
    : isHostinger
      ? 465
      : 587;

  const envSecureRaw = String(process.env.SMTP_SECURE || process.env.SMPT_SECURE || "")
    .toLowerCase()
    .trim();
  const secure =
    envSecureRaw === "true"
      ? true
      : envSecureRaw === "false"
        ? port === 465
        : port === 465;

  return {
    port,
    secure,
    options: {
      host: smtpHost.trim(),
      port,
      secure,
      auth: {
        user: smtpUser.trim(),
        pass: smtpPassword
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000
    }
  };
}

function fmtInr(val: number): string {
  const n = Number.isFinite(val) ? val : 0;
  return `Rs. ${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function sanitizePdfText(val: unknown): string {
  return String(val ?? "")
    .replace(/₹/g, "Rs. ")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, " ")
    .trim();
}

function numberToIndianWords(num: number): string {
  const whole = Math.max(0, Math.floor(Math.round(num * 100) / 100));
  const paise = Math.round((Math.round(num * 100) - whole * 100));
  if (whole === 0 && paise === 0) return "Rupees Zero Only";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen"
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const twoDigits = (n: number): string => {
    if (n < 20) return ones[n];
    const t = Math.floor(n / 10);
    const o = n % 10;
    return `${tens[t]}${o ? ` ${ones[o]}` : ""}`;
  };

  const threeDigits = (n: number): string => {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    if (h && rem) return `${ones[h]} Hundred ${twoDigits(rem)}`;
    if (h) return `${ones[h]} Hundred`;
    return twoDigits(rem);
  };

  let rem = whole;
  const parts: string[] = [];
  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;

  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rem) parts.push(threeDigits(rem));

  let result = `Rupees ${parts.join(" ") || "Zero"}`;
  if (paise > 0) {
    result += ` and ${twoDigits(paise)} Paise`;
  }
  return `${result} Only`;
}

function safeFileSegment(raw: string): string {
  return String(raw || "ORDER")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "ORDER";
}

export function getInvoicePdfFilename(invoiceNumber: string, orderId: string): string {
  return `Veera_Computers_Invoice_${safeFileSegment(invoiceNumber || orderId)}.pdf`;
}

/**
 * Generates an official A4 B&W-logo GST Tax Invoice PDF buffer using PDFKit.
 * Safe for Hostinger Node.js (no Chromium or native binary dependencies).
 */
export async function generateOrderInvoicePdfBuffer(
  order: any,
  invoiceNumberLabel: string
): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 40,
        info: {
          Title: `Veera Computers Tax Invoice ${invoiceNumberLabel}`,
          Author: "Veera Computers",
          Subject: `GST Invoice for Order ${order?.id || ""}`
        }
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err: Error) => reject(err));

      const pageW = doc.page.width;
      const left = 40;
      const right = pageW - 40;
      const contentW = right - left;

      const orderId = sanitizePdfText(order?.id || "N/A");
      const invoiceNo = sanitizePdfText(invoiceNumberLabel || orderId);
      const paymentRef = sanitizePdfText(order?.paymentId || "Verified Online Payment");
      const invoiceDate = new Date(order?.createdAt || Date.now()).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
      const customerName = sanitizePdfText(order?.customerName || "Customer");
      const customerEmail = sanitizePdfText(order?.customerEmail || "");
      const customerPhone = sanitizePdfText(order?.customerPhone || "");
      const customerState = sanitizePdfText(order?.customerState || "Maharashtra");
      const customerGst = sanitizePdfText(order?.customerGst || "");

      const totalPaid = Math.max(0, Number(order?.total) || 0);
      const subtotal = Math.max(
        0,
        Number(order?.subtotal ?? totalPaid) || 0
      );
      const couponDiscount = Math.max(0, Number(order?.discount || 0));
      const walletDiscount = Math.max(
        0,
        Number(order?.walletDiscount ?? order?.cashbackDiscount ?? order?.cashbackUsed ?? 0)
      );
      const prepaidUsed = Math.max(
        0,
        Number(order?.prepaidDiscount ?? order?.prepaidWalletUsed ?? 0)
      );

      const gstRate = 0.18;
      const basePrice = totalPaid / (1 + gstRate);
      const totalGst = totalPaid - basePrice;
      const cleanedState = customerState.toUpperCase();
      const isIntrastate =
        cleanedState === "" ||
        cleanedState.includes("MAHARASHTRA") ||
        cleanedState.includes("MH") ||
        cleanedState.includes("27");
      const cgst = isIntrastate ? totalGst / 2 : 0;
      const sgst = isIntrastate ? totalGst / 2 : 0;
      const igst = isIntrastate ? 0 : totalGst;

      // Top accent bar (monochrome crisp GST invoice look)
      doc.rect(left, 34, contentW, 4).fill("#0f172a");

      // Logo (B&W Veera Computers logo)
      const logoCandidates = [
        path.resolve(process.cwd(), "public/assets/veera_logo_bw.png"),
        path.resolve(process.cwd(), "dist/assets/veera_logo_bw.png")
      ];
      const logoPath = logoCandidates.find((p) => fs.existsSync(p));
      let brandTextX = left;
      if (logoPath) {
        try {
          doc.image(logoPath, left, 48, { width: 72 });
          brandTextX = left + 82;
        } catch {
          brandTextX = left;
        }
      }

      // Seller info
      doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(17).text("Veera Computers", brandTextX, 49);
      doc.fillColor("#334155").font("Helvetica").fontSize(9).text("Computer Hardware & Software Service", brandTextX, 70);
      doc.fillColor("#475569").fontSize(8.2).text(
        "P. No. 1-11-42, Krishna Mandir, Bansipura, Mama Chowk,\nJalna, Maharashtra - 431203",
        brandTextX,
        83,
        { width: 250, lineGap: 1.5 }
      );
      doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(8.5).text("GSTIN: 27BQIPS8843L1ZX", brandTextX, 108);
      doc.fillColor("#475569").font("Helvetica").fontSize(8).text("Email: support@veerait.com | Web: https://veerait.com", brandTextX, 120);

      // Right side TAX INVOICE badge
      doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(16).text("TAX INVOICE", right - 170, 48, {
        width: 170,
        align: "right"
      });
      doc.rect(right - 68, 70, 68, 17).fillAndStroke("#f1f5f9", "#0f172a");
      doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(8.5).text("PAID", right - 68, 75, {
        width: 68,
        align: "center"
      });
      doc.fillColor("#334155").font("Helvetica-Bold").fontSize(8.5).text(`Invoice No: ${invoiceNo}`, right - 210, 94, {
        width: 210,
        align: "right"
      });
      doc.fillColor("#475569").font("Helvetica").fontSize(8).text(`Order ID: ${orderId}`, right - 210, 106, {
        width: 210,
        align: "right"
      });
      doc.text(`Date: ${sanitizePdfText(invoiceDate)}`, right - 210, 118, {
        width: 210,
        align: "right"
      });

      // Divider
      let y = 140;
      doc.moveTo(left, y).lineTo(right, y).lineWidth(1).stroke("#cbd5e1");
      y += 12;

      // Bill To & Payment Info boxes
      const halfW = (contentW - 14) / 2;
      doc.roundedRect(left, y, halfW, 74, 4).fillAndStroke("#f8fafc", "#cbd5e1");
      doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(8).text("BILL TO (CUSTOMER)", left + 10, y + 8);
      doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(9.5).text(customerName, left + 10, y + 21, { width: halfW - 20 });
      doc.fillColor("#334155").font("Helvetica").fontSize(8.2);
      let billY = y + 35;
      if (customerEmail) {
        doc.text(`Email: ${customerEmail}`, left + 10, billY, { width: halfW - 20 });
        billY += 11;
      }
      if (customerPhone) {
        doc.text(`Phone: ${customerPhone}`, left + 10, billY, { width: halfW - 20 });
        billY += 11;
      }
      doc.text(`State: ${customerState}${customerGst ? ` | GSTIN: ${customerGst}` : ""}`, left + 10, billY, {
        width: halfW - 20
      });

      const box2X = left + halfW + 14;
      doc.roundedRect(box2X, y, halfW, 74, 4).fillAndStroke("#f8fafc", "#cbd5e1");
      doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(8).text("PAYMENT DETAILS", box2X + 10, y + 8);
      doc.fillColor("#334155").font("Helvetica").fontSize(8.2);
      doc.text(`Payment Ref: ${paymentRef}`, box2X + 10, y + 22, { width: halfW - 20 });
      doc.text(`Status: Payment Confirmed (Paid)`, box2X + 10, y + 34, { width: halfW - 20 });
      doc.text(
        `Place of Supply: ${isIntrastate ? "Maharashtra (27) - CGST/SGST" : `${customerState} - IGST`}`,
        box2X + 10,
        y + 46,
        { width: halfW - 20 }
      );
      doc.text(`Delivery: Digital License / Email & WhatsApp`, box2X + 10, y + 58, { width: halfW - 20 });

      y += 90;

      // Items table header
      const colNoW = 22;
      const colHsnW = 50;
      const colQtyW = 30;
      const colRateW = 78;
      const colAmtW = 88;
      const colDescW = contentW - colNoW - colHsnW - colQtyW - colRateW - colAmtW;

      const drawTableHeader = (topY: number) => {
        doc.rect(left, topY, contentW, 22).fill("#0f172a");
        doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(7.8);
        doc.text("#", left + 6, topY + 7, { width: colNoW - 6 });
        doc.text("Product Description & Activation Key(s)", left + colNoW + 4, topY + 7, { width: colDescW - 8 });
        doc.text("HSN/SAC", left + colNoW + colDescW, topY + 7, { width: colHsnW, align: "center" });
        doc.text("Qty", left + colNoW + colDescW + colHsnW, topY + 7, { width: colQtyW, align: "center" });
        doc.text("Unit Price", left + colNoW + colDescW + colHsnW + colQtyW, topY + 7, { width: colRateW - 6, align: "right" });
        doc.text("Amount", right - colAmtW, topY + 7, { width: colAmtW - 10, align: "right" });
      };

      drawTableHeader(y);
      y += 22;

      const items = Array.isArray(order?.items) ? order.items : [];
      items.forEach((it: any, idx: number) => {
        const prod = it?.product || {};
        const name = sanitizePdfText(prod.name || "Software License");
        const isHardware = String(prod.category || "software").toLowerCase() === "hardware";
        const hsn = isHardware ? "8471" : "997331";
        const qty = Math.max(1, Number(it?.quantity || 1));
        const unitPrice = Number(it?.unitPrice ?? prod.price ?? 0);
        const lineAmt = Number(it?.lineTotal ?? unitPrice * qty);

        const assignedKeys: string[] = Array.isArray(it?.assignedKeys) ? it.assignedKeys : [];
        const keyLines: string[] = [];
        assignedKeys.forEach((rawKey: string) => {
          const parsed = parseComboKeyPair(String(rawKey || ""));
          if (parsed) {
            keyLines.push(`${sanitizePdfText(parsed.label1)}: ${sanitizePdfText(parsed.key1)}`);
            keyLines.push(`${sanitizePdfText(parsed.label2)}: ${sanitizePdfText(parsed.key2)}`);
          } else {
            keyLines.push(`Key: ${sanitizePdfText(rawKey)}`);
          }
        });

        doc.font("Helvetica-Bold").fontSize(8.8);
        const nameH = doc.heightOfString(name, { width: colDescW - 10 });
        let keysH = 0;
        if (keyLines.length > 0) {
          doc.font("Courier").fontSize(7.6);
          keysH = keyLines.reduce(
            (sum, ln) => sum + doc.heightOfString(ln, { width: colDescW - 18 }) + 1.5,
            8
          );
        }
        const rowH = Math.max(30, Math.ceil(nameH + keysH + 14));

        if (y + rowH > doc.page.height - 170) {
          doc.addPage();
          y = 45;
          drawTableHeader(y);
          y += 22;
        }

        doc.rect(left, y, contentW, rowH).fillAndStroke(idx % 2 === 0 ? "#ffffff" : "#f8fafc", "#e2e8f0");
        doc.fillColor("#334155").font("Helvetica").fontSize(8.3).text(String(idx + 1), left + 6, y + 8, { width: colNoW - 6 });
        doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(8.8).text(name, left + colNoW + 4, y + 7, { width: colDescW - 10 });

        if (keyLines.length > 0) {
          let ky = y + 7 + nameH + 4;
          const boxH = keysH - 2;
          doc.roundedRect(left + colNoW + 4, ky - 2, colDescW - 12, boxH, 3).fillAndStroke("#f1f5f9", "#cbd5e1");
          doc.fillColor("#0f172a").font("Courier").fontSize(7.6);
          for (const ln of keyLines) {
            const lh = doc.heightOfString(ln, { width: colDescW - 18 });
            doc.text(ln, left + colNoW + 8, ky + 1, { width: colDescW - 18 });
            ky += lh + 1.5;
          }
        }

        doc.fillColor("#475569").font("Helvetica").fontSize(7.9).text(hsn, left + colNoW + colDescW, y + 8, { width: colHsnW, align: "center" });
        doc.text(String(qty), left + colNoW + colDescW + colHsnW, y + 8, { width: colQtyW, align: "center" });
        doc.text(fmtInr(unitPrice), left + colNoW + colDescW + colHsnW + colQtyW, y + 8, { width: colRateW - 6, align: "right" });
        doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(8.2).text(fmtInr(lineAmt), right - colAmtW, y + 8, { width: colAmtW - 10, align: "right" });

        y += rowH;
      });

      y += 14;

      // Ensure room for totals block
      if (y > doc.page.height - 200) {
        doc.addPage();
        y = 48;
      }

      // Left note: amount in words & GST note
      const sumW = 216;
      const sumX = right - sumW;
      const leftNoteW = contentW - sumW - 14;
      doc.roundedRect(left, y, leftNoteW, 92, 4).fillAndStroke("#f8fafc", "#e2e8f0");
      doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(7.6).text("AMOUNT IN WORDS", left + 10, y + 8);
      doc.fillColor("#334155").font("Helvetica-Bold").fontSize(8).text(
        numberToIndianWords(totalPaid),
        left + 10,
        y + 21,
        { width: leftNoteW - 22, lineGap: 1.5 }
      );
      doc.fillColor("#64748b").font("Helvetica").fontSize(7).text(
        "All prices include 18% GST. Software keys are genuine and delivered digitally. Activate within 5 days for seamless online activation.",
        left + 10,
        y + 52,
        { width: leftNoteW - 22, lineGap: 1.5 }
      );

      // Right totals summary table
      const drawSumRow = (label: string, value: string, bold = false, highlight = false) => {
        if (highlight) {
          doc.rect(sumX, y, sumW, 24).fill("#0f172a");
          doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(9.2).text(label, sumX + 10, y + 7, { width: 88 });
          doc.text(value, sumX + 98, y + 7, { width: sumW - 108, align: "right" });
          y += 24;
          return;
        }
        doc.fillColor(bold ? "#0f172a" : "#475569").font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(8.1).text(label, sumX + 6, y + 2, { width: 104 });
        doc.fillColor("#0f172a").font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(8.1).text(value, sumX + 110, y + 2, { width: sumW - 118, align: "right" });
        y += 14;
      };

      drawSumRow("Subtotal:", fmtInr(subtotal));
      if (couponDiscount > 0) drawSumRow("Coupon Discount:", `- ${fmtInr(couponDiscount)}`);
      if (walletDiscount > 0) drawSumRow("Wallet Discount:", `- ${fmtInr(walletDiscount)}`);
      if (prepaidUsed > 0) drawSumRow("Prepaid Wallet:", `- ${fmtInr(prepaidUsed)}`);
      doc.moveTo(sumX + 6, y).lineTo(right - 6, y).lineWidth(0.6).stroke("#cbd5e1");
      y += 4;
      drawSumRow("Taxable Value:", fmtInr(basePrice));
      if (isIntrastate) {
        drawSumRow("CGST (9%):", fmtInr(cgst));
        drawSumRow("SGST (9%):", fmtInr(sgst));
      } else {
        drawSumRow("IGST (18%):", fmtInr(igst));
      }
      y += 2;
      drawSumRow("Total Paid", fmtInr(totalPaid), true, true);

      // Footer
      const footerY = Math.max(y + 28, doc.page.height - 86);
      doc.moveTo(left, footerY).lineTo(right, footerY).lineWidth(0.8).stroke("#cbd5e1");
      doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(8).text(
        "For Veera Computers",
        right - 180,
        footerY + 10,
        { width: 180, align: "right" }
      );
      doc.fillColor("#64748b").font("Helvetica").fontSize(6.8).text(
        "Computer-Generated Invoice (No signature required)",
        right - 220,
        footerY + 23,
        { width: 220, align: "right" }
      );
      doc.fillColor("#475569").font("Helvetica-Bold").fontSize(7.2).text(
        "Veera Computers | Support: support@veerait.com | veerait.com",
        left,
        footerY + 10,
        { width: 295 }
      );
      doc.fillColor("#94a3b8").font("Helvetica").fontSize(6.7).text(
        "Official GST Tax Invoice issued under the CGST Act, 2017.",
        left,
        footerY + 23,
        { width: 295 }
      );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
