import TelegramBot from 'node-telegram-bot-api';
import fs from 'fs-extra';

const token = process.env.BOT_TOKEN;
const bot = new TelegramBot(token, { polling: true });

// Wallet kayıt dosyası
const DATA_FILE = "./wallets.json";

// Eğer yoksa oluştur
if (!fs.existsSync(DATA_FILE)) {
  fs.writeJsonSync(DATA_FILE, []);
}

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text?.trim();

  if (!text) return;

  // Start komutu
  if (text === "/start") {
    return bot.sendMessage(
      chatId,
      "🚀 Welcome to SkyHawk Airdrop Bot!\n\nSend your **BNB Chain wallet** to join the airdrop."
    );
  }

  // Wallet formatı kontrolü
  if (text.startsWith("0x") && text.length === 42) {

    let wallets = await fs.readJson(DATA_FILE);

    if (wallets.includes(text)) {
      return bot.sendMessage(chatId, "⚠️ This wallet is already registered!");
    }

    wallets.push(text);
    await fs.writeJson(DATA_FILE, wallets);

    return bot.sendMessage(chatId, "✅ Your wallet has been registered!");
  }

  bot.sendMessage(chatId, "⚠️ Please send a valid BNB Chain wallet (0x...).");
});