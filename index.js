import express from "express";

const app = express();

// TradingView can send JSON or plain text.
app.use(express.json({ type: ["application/json", "text/json", "*/json"] }));
app.use(express.text({ type: ["text/plain", "text/*"] }));

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";

function isJsonBody(req) {
  return typeof req.body === "object" && req.body !== null && !Array.isArray(req.body);
}

function formatSignal(payload) {
  // Expected fields (you can change later):
  // action, symbol, price, sl, tp, timeframe, strategy, note
  const action = payload.action || payload.side || "SIGNAL";
  const symbol = payload.symbol || payload.ticker || "";
  const price = payload.price || payload.entry || "";
  const sl = payload.sl || payload.stop || "";
  const tp = payload.tp || payload.take || payload.take_profit || "";
  const timeframe = payload.timeframe || payload.tf || "";
  const strategy = payload.strategy || payload.name || "";
  const note = payload.note || "";

  const lines = [];
  lines.push(`${action.toUpperCase()} ${symbol}`.trim());

  if (price) lines.push(`Entry: ${price}`);
  if (sl) lines.push(`SL: ${sl}`);
  if (tp) lines.push(`TP: ${tp}`);
  if (timeframe) lines.push(`TF: ${timeframe}`);
  if (strategy) lines.push(`Strategy: ${strategy}`);
  if (note) lines.push(`Note: ${note}`);

  return lines.join("\n").trim();
}

async function sendTelegramMessage(text) {
  if (!BOT_TOKEN || !CHAT_ID) {
    throw new Error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID");
  }

  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text,
      disable_web_page_preview: true
    })
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Telegram API error: ${res.status} ${body}`);
  }
}

app.get("/", (req, res) => {
  res.status(200).send("OK");
});

app.post("/webhook", async (req, res) => {
  try {
    if (WEBHOOK_SECRET) {
      const secret = req.get("x-webhook-secret");
      if (secret !== WEBHOOK_SECRET) {
        return res.status(401).send("Unauthorized");
      }
    }

    let message = "";
    if (isJsonBody(req)) {
      message = formatSignal(req.body);
    } else if (typeof req.body === "string") {
      message = req.body.trim();
    }

    if (!message) {
      return res.status(400).send("Empty message");
    }

    await sendTelegramMessage(message);
    res.status(200).send("Sent");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error");
  }
});

app.listen(PORT, () => {
  console.log(`Listening on ${PORT}`);
});
