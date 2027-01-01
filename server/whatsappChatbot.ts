import { buildDisplayCashbackSlabs } from "../src/utils/dealerSettings";

interface InboundWhatsAppMessage {
  id?: string;
  from?: string;
  type?: string;
  text?: { body?: string };
  interactive?: {
    type?: string;
    list_reply?: { id?: string; title?: string };
    button_reply?: { id?: string; title?: string };
  };
}

export interface ChatbotContext {
  whatsappToken: string;
  phoneNumberId: string;
  adminPhone?: string;
  storeUrl?: string;
  findRegisteredUser: (type: "whatsapp", phoneLast10: string) => Promise<any | null>;
  loadStoreDb: () => Promise<{ db: any }>;
  loadDealerSettings: () => Promise<any>;
  logOutbound: (entry: {
    eventType: "custom_admin_broadcast";
    templateName: string;
    recipientPhone: string;
    variables: string[];
    status: "success" | "failed";
    attempts: number;
    requestPayload?: any;
    responsePayload?: any;
    error?: string;
  }) => void;
}

// Bounded in-memory deduplication set to avoid duplicate replies on Meta webhook retries
const processedMessageIds = new Set<string>();
const MAX_PROCESSED_IDS = 1000;

function markMessageProcessed(messageId?: string): boolean {
  if (!messageId) return true;
  if (processedMessageIds.has(messageId)) return false;
  if (processedMessageIds.size >= MAX_PROCESSED_IDS) {
    const oldest = processedMessageIds.values().next().value;
    if (oldest) processedMessageIds.delete(oldest);
  }
  processedMessageIds.add(messageId);
  return true;
}

function normalizeLast10(raw?: string): string {
  const digits = String(raw || "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function formatInr(val: number): string {
  const num = Number(val || 0);
  if (!Number.isFinite(num)) return "₹0.00";
  return `₹${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function clip(text: string, maxLen: number): string {
  const clean = String(text || "").trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, Math.max(0, maxLen - 1)).trimEnd() + "…";
}

async function sendMetaMessage(
  ctx: ChatbotContext,
  toWaId: string,
  payload: Record<string, any>,
  logLabel: string
): Promise<boolean> {
  if (!ctx.whatsappToken || !ctx.phoneNumberId || !toWaId) {
    console.warn(`[WA-CHATBOT] Missing WhatsApp credentials or recipient for ${logLabel}.`);
    return false;
  }

  const url = `https://graph.facebook.com/v20.0/${ctx.phoneNumberId}/messages`;
  const body = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: toWaId,
    ...payload
  };

  try {
    const resp = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ctx.whatsappToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    const data = await resp.json().catch(() => ({}));

    if (!resp.ok) {
      console.error(`[WA-CHATBOT] Meta API error (${resp.status}) on ${logLabel}:`, data?.error?.message || data);
      ctx.logOutbound({
        eventType: "custom_admin_broadcast",
        templateName: `chatbot_${logLabel}`,
        recipientPhone: toWaId,
        variables: [logLabel],
        status: "failed",
        attempts: 1,
        requestPayload: body,
        responsePayload: data,
        error: data?.error?.message || `HTTP ${resp.status}`
      });
      return false;
    }

    ctx.logOutbound({
      eventType: "custom_admin_broadcast",
      templateName: `chatbot_${logLabel}`,
      recipientPhone: toWaId,
      variables: [logLabel],
      status: "success",
      attempts: 1,
      responsePayload: data
    });
    return true;
  } catch (err: any) {
    console.error(`[WA-CHATBOT] Network error on ${logLabel}:`, err?.message || err);
    return false;
  }
}

async function sendTextWithMenuButtons(
  ctx: ChatbotContext,
  toWaId: string,
  text: string,
  logLabel: string,
  includeAddMoneyButton = false
) {
  const buttons: Array<{ type: "reply"; reply: { id: string; title: string } }> = [
    { type: "reply", reply: { id: "menu_main", title: "Main Menu" } }
  ];
  if (includeAddMoneyButton) {
    buttons.push({ type: "reply", reply: { id: "add_money", title: "Add Money" } });
  } else {
    buttons.push({ type: "reply", reply: { id: "support", title: "Contact Support" } });
  }

  return sendMetaMessage(
    ctx,
    toWaId,
    {
      type: "interactive",
      interactive: {
        type: "button",
        body: { text: clip(text, 1024) },
        footer: { text: "Veera Computers" },
        action: { buttons }
      }
    },
    logLabel
  );
}

async function sendMainMenu(
  ctx: ChatbotContext,
  toWaId: string,
  displayName: string,
  isDealer: boolean
) {
  const roleLabel = isDealer ? "B2B Dealer" : "Customer";
  const listSent = await sendMetaMessage(
    ctx,
    toWaId,
    {
      type: "interactive",
      interactive: {
        type: "list",
        header: {
          type: "text",
          text: "Veera Computers"
        },
        body: {
          text: clip(
            `Namaste ${displayName || "Partner"}!\n\nAap ${roleLabel} account se connected hain. Niche menu se option choose karein:`,
            1024
          )
        },
        footer: {
          text: "Reply MENU anytime"
        },
        action: {
          button: "Open Menu",
          sections: [
            {
              title: "Account & Orders",
              rows: [
                {
                  id: "wallet_balance",
                  title: "Wallet & Cashback",
                  description: "Check prepaid balance & cashback"
                },
                {
                  id: "recent_orders",
                  title: "Recent Orders & Keys",
                  description: "View last 3 orders & license keys"
                },
                {
                  id: "track_order",
                  title: "Track Order by ID",
                  description: "Check status using Order ID"
                }
              ]
            },
            {
              title: "Offers & Support",
              rows: [
                {
                  id: "dealer_offers",
                  title: "Discounts & Slabs",
                  description: "Dealer discount & cashback rates"
                },
                {
                  id: "add_money",
                  title: "Add Prepaid Balance",
                  description: "Instant UPI wallet recharge link"
                },
                {
                  id: "support",
                  title: "Contact Owner",
                  description: "Get direct support details"
                }
              ]
            }
          ]
        }
      }
    },
    "main_menu"
  );

  if (!listSent) {
    await sendMetaMessage(
      ctx,
      toWaId,
      {
        type: "text",
        text: {
          body:
            `Namaste ${displayName || "Partner"}! (${roleLabel})\n` +
            `*Veera Computers Menu*\n\n` +
            `1️⃣ Wallet & Cashback\n` +
            `2️⃣ Recent Orders & Keys\n` +
            `3️⃣ Track Order by ID\n` +
            `4️⃣ Discounts & Slabs\n` +
            `5️⃣ Add Prepaid Balance\n` +
            `6️⃣ Contact Owner\n\n` +
            `Number (1–6) ya *MENU* reply karein.`
        }
      },
      "main_menu_text_fallback"
    );
  }
}

function findMatchingReseller(db: any, user: any, phoneLast10: string): any | null {
  const userEmail = String(user?.email || "").toLowerCase().trim();
  const userId = String(user?.id || user?.userId || "");
  return (
    (db.resellers || []).find((r: any) => {
      if (userId && r.userId === userId) return true;
      if (userEmail && String(r.email || "").toLowerCase().trim() === userEmail) return true;
      const rPhone = normalizeLast10(r.phone);
      return phoneLast10.length === 10 && rPhone === phoneLast10;
    }) || null
  );
}

function getUserOrders(db: any, user: any, phoneLast10: string): any[] {
  const userEmail = String(user?.email || "").toLowerCase().trim();
  return (db.orders || [])
    .filter((o: any) => {
      const oEmail = String(o.customerEmail || "").toLowerCase().trim();
      const oPhone = normalizeLast10(o.customerPhone);
      const emailMatch = Boolean(userEmail && oEmail && oEmail === userEmail);
      const phoneMatch = Boolean(phoneLast10.length === 10 && oPhone && oPhone === phoneLast10);
      return emailMatch || phoneMatch;
    })
    .sort((a: any, b: any) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      return tb - ta;
    });
}

function formatOrderBlock(order: any): string {
  const items = Array.isArray(order.items) ? order.items : [];
  const itemSummary =
    items.length > 0
      ? items
          .map((it: any) => `${it.product?.name || "Product"} (x${it.quantity || 1})`)
          .join(", ")
      : "Order Item";
  const keys: string[] = [];
  for (const it of items) {
    if (Array.isArray(it.assignedKeys)) {
      for (const k of it.assignedKeys) {
        if (k) keys.push(String(k));
      }
    }
  }

  const lines = [
    `Order ID: ${order.id}`,
    `Product: ${clip(itemSummary, 140)}`,
    `Amount: ${formatInr(Number(order.total || 0))}`,
    `Payment: ${String(order.paymentStatus || "pending").toUpperCase()}`
  ];

  if (order.shippingStatus && order.shippingStatus !== "not_applicable") {
    lines.push(`Shipping: ${String(order.shippingStatus).toUpperCase()}`);
    if (order.trackingId) lines.push(`Tracking ID: ${order.trackingId}`);
  }
  if (keys.length > 0) {
    lines.push(`Key(s): ${keys.slice(0, 3).join(" | ")}`);
  }
  return lines.join("\n");
}

function resolveUserSelection(msg: InboundWhatsAppMessage): string {
  const listId = msg.interactive?.list_reply?.id;
  if (listId) return listId.trim().toLowerCase();

  const btnId = msg.interactive?.button_reply?.id;
  if (btnId) return btnId.trim().toLowerCase();

  const rawText = String(msg.text?.body || "").trim();
  const lower = rawText.toLowerCase();

  if (
    !lower ||
    ["hi", "hello", "hey", "menu", "help", "start", "0", "namaste", "info", "options"].includes(lower)
  ) {
    return "menu_main";
  }
  if (lower === "1" || lower.includes("wallet") || lower.includes("balance")) {
    return "wallet_balance";
  }
  if (lower === "2" || lower.includes("recent order") || lower === "orders" || lower.includes("my order")) {
    return "recent_orders";
  }
  if (lower === "3" || lower.includes("track")) {
    return "track_order";
  }
  if (lower === "4" || lower.includes("discount") || lower.includes("cashback") || lower.includes("slab") || lower.includes("offer")) {
    return "dealer_offers";
  }
  if (lower === "5" || lower.includes("add money") || lower.includes("recharge") || lower.includes("topup") || lower.includes("top-up")) {
    return "add_money";
  }
  if (lower === "6" || lower.includes("support") || lower.includes("owner") || lower.includes("contact")) {
    return "support";
  }

  // Match Order ID lookup pattern (e.g., ORD-1, ORD-123456 or order_XXXX)
  if (/^(ord[-_]?[a-z0-9]{1,}|order[_-][a-z0-9]{1,})$/i.test(rawText)) {
    return `order_lookup:${rawText}`;
  }

  return "menu_main";
}

export async function handleInboundWhatsAppChatbotMessage(
  msg: InboundWhatsAppMessage,
  ctx: ChatbotContext
): Promise<void> {
  if (!msg || !msg.from) return;
  if (!markMessageProcessed(msg.id)) return;

  // Only handle text & interactive list/button replies
  if (msg.type !== "text" && msg.type !== "interactive") {
    return;
  }

  const toWaId = String(msg.from).replace(/\D/g, "");
  const phoneLast10 = normalizeLast10(toWaId);
  if (phoneLast10.length < 10) return;

  // Prevent replying to our own admin/business sender loops if ever echoed
  const storeUrl = ctx.storeUrl || "https://veerait.com";

  // Security check: only registered dealers/customers can view account data
  const registeredUser = await ctx.findRegisteredUser("whatsapp", phoneLast10);
  if (!registeredUser) {
    await sendMetaMessage(
      ctx,
      toWaId,
      {
        type: "text",
        text: {
          body:
            `Namaste! Aapka number Veera Computers par registered nahi hai.\n\n` +
            `Wallet, orders aur dealer discounts check karne ke liye pehle Sign Up karein:\n${storeUrl}\n\n` +
            `Help ke liye support se sampark karein.`
        }
      },
      "unregistered"
    );
    return;
  }

  const displayName = String(registeredUser.name || registeredUser.businessName || "Partner").trim();
  const action = resolveUserSelection(msg);

  // Show interactive list menu
  if (action === "menu_main") {
    const isDealer = registeredUser.role === "b2b" || Boolean(registeredUser.businessName);
    await sendMainMenu(ctx, toWaId, displayName, isDealer);
    return;
  }

  if (action === "wallet_balance") {
    const { db } = await ctx.loadStoreDb();
    const reseller = findMatchingReseller(db, registeredUser, phoneLast10);
    const balance = Number(reseller?.walletBalance || 0);
    const resellerId = reseller?.userId || registeredUser.id || "";
    const emailLower = String(registeredUser.email || "").toLowerCase().trim();

    const cashbackEarned = (db.walletTransactions || [])
      .filter(
        (t: any) =>
          t.type === "cashback" &&
          t.status === "completed" &&
          ((resellerId && t.resellerId === resellerId) ||
            (emailLower && String(t.resellerId || "").toLowerCase().trim() === emailLower))
      )
      .reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);

    const pendingCount = (db.walletTransactions || []).filter(
      (t: any) =>
        t.status === "pending" &&
        ((resellerId && t.resellerId === resellerId) ||
          (emailLower && String(t.resellerId || "").toLowerCase().trim() === emailLower))
    ).length;

    const lines = [
      `Wallet Summary (${displayName})`,
      ``,
      `Prepaid Balance: ${formatInr(balance)}`,
      `Cashback Earned: ${formatInr(cashbackEarned)}`,
      ...(pendingCount > 0 ? [`Pending Requests: ${pendingCount}`] : []),
      ``,
      `Balance sirf Veera Computers orders par redeem hota hai.`
    ];

    await sendTextWithMenuButtons(ctx, toWaId, lines.join("\n"), "wallet_balance", true);
    return;
  }

  if (action === "recent_orders") {
    const { db } = await ctx.loadStoreDb();
    const orders = getUserOrders(db, registeredUser, phoneLast10).slice(0, 3);

    if (orders.length === 0) {
      await sendTextWithMenuButtons(
        ctx,
        toWaId,
        `Abhi aapke account par koi order record nahi mila.\n\nNaya order place karne ke liye visit karein:\n${storeUrl}`,
        "recent_orders_empty"
      );
      return;
    }

    const body =
      `Aapke Recent Orders (${orders.length}):\n\n` +
      orders.map((o, idx) => `${idx + 1}. ${formatOrderBlock(o)}`).join("\n\n");

    await sendTextWithMenuButtons(ctx, toWaId, body, "recent_orders");
    return;
  }

  if (action === "track_order") {
    await sendTextWithMenuButtons(
      ctx,
      toWaId,
      `Order status track karne ke liye apna *Order ID* message karein.\n\nExample: ORD-10245\n\nMain aapke order ka live payment, shipping aur license key status bhej dunga.`,
      "track_order_prompt"
    );
    return;
  }

  if (action.startsWith("order_lookup:")) {
    const requestedId = action.slice("order_lookup:".length).trim().toLowerCase();
    const { db } = await ctx.loadStoreDb();
    const userOrders = getUserOrders(db, registeredUser, phoneLast10);
    const matched = userOrders.find((o: any) => String(o.id || "").toLowerCase() === requestedId);

    if (!matched) {
      await sendTextWithMenuButtons(
        ctx,
        toWaId,
        `Order ID "${requestedId.toUpperCase()}" aapke registered account me nahi mila.\n\nKripya sahi Order ID check karein ya Recent Orders option chunein.`,
        "order_lookup_not_found"
      );
      return;
    }

    await sendTextWithMenuButtons(
      ctx,
      toWaId,
      `Order Details:\n\n${formatOrderBlock(matched)}`,
      "order_lookup_found"
    );
    return;
  }

  if (action === "dealer_offers") {
    const settings = await ctx.loadDealerSettings();
    const slabs = buildDisplayCashbackSlabs(settings);
    const slabLines = slabs.map((s) => `• ${s.label}: ${s.badge}`).join("\n");

    const lines = [
      `Dealer Discount & Cashback Slabs`,
      ``,
      ...(settings.dealerDiscountPct > 0 ? [`Auto Dealer Discount: ${settings.dealerDiscountPct}%`] : []),
      `Prepaid Order Discount: ${
        settings.prepaidDiscountEnabled ? `${settings.prepaidDiscountPct}% ON` : "Currently OFF"
      }`,
      `Minimum Wallet Top-Up: ${formatInr(settings.minWalletTopup)}`,
      ``,
      `Top-Up Cashback Slabs:`,
      slabLines
    ];

    await sendTextWithMenuButtons(ctx, toWaId, lines.join("\n"), "dealer_offers", true);
    return;
  }

  if (action === "add_money") {
    const settings = await ctx.loadDealerSettings();
    const body =
      `Add Prepaid Balance (UPI Instant Credit)\n\n` +
      `Minimum Top-Up: ${formatInr(settings.minWalletTopup)}\n` +
      `1. Open: ${storeUrl}\n` +
      `2. Login karke *+ Add Money* par click karein\n` +
      `3. UPI / QR se pay karte hi balance automatically update ho jayega.`;

    await sendTextWithMenuButtons(ctx, toWaId, body, "add_money");
    return;
  }

  if (action === "support") {
    const supportPhone = String(ctx.adminPhone || "").replace(/[^\d+]/g, "");
    const lines = [
      `Veera Computers Support`,
      ``,
      ...(supportPhone ? [`Phone / WhatsApp: ${supportPhone}`] : []),
      `Website: ${storeUrl}`,
      ``,
      `Order ya license key me koi help chahiye to apna Order ID yahan reply karein.`
    ];

    await sendTextWithMenuButtons(ctx, toWaId, lines.join("\n"), "support");
  }
}
