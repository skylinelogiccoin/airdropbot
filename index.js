import { Telegraf } from "telegraf";
import fs from "fs";

const bot = new Telegraf(process.env.BOT_TOKEN);
const adminId = process.env.ADMIN_ID; // telegram user id

const walletFile = "./data/wallets.json";
let wallets = [];

if (fs.existsSync(walletFile)) {
    wallets = JSON.parse(fs.readFileSync(walletFile));
} else {
    fs.writeFileSync(walletFile, JSON.stringify([]));
}

const walletRegex = /0x[a-fA-F0-9]{40}/;

// Mesajları dinle
bot.on("text", (ctx) => {
    const text = ctx.message.text;
    const user = ctx.message.from;

    const match = text.match(walletRegex);

    if (match) {
        const address = match[0].toLowerCase();

        const exists = wallets.find((e) => e.address === address);

        if (exists) {
            return ctx.reply("You already submitted your wallet ✔️");
        }

        const newEntry = {
            userId: user.id,
            username: user.username || "",
            address,
            time: new Date().toISOString(),
        };

        wallets.push(newEntry);
        fs.writeFileSync(walletFile, JSON.stringify(wallets, null, 2));

        ctx.reply(`Wallet saved! 🪂\nAddress: ${address}`);
    }
});

// ADMIN stats
bot.command("stats", (ctx) => {
    if (ctx.from.id != adminId) return;

    ctx.reply(
        `📊 Airdrop Stats:\n\nTotal entries: ${wallets.length}`
    );
});

// ADMIN export (CSV)
bot.command("export", (ctx) => {
    if (ctx.from.id != adminId) return;

    const csvData = wallets
        .map((w) => `${w.userId},${w.username},${w.address},${w.time}`)
        .join("\n");

    fs.writeFileSync("./data/export.csv", csvData);

    ctx.replyWithDocument({
        source: "./data/export.csv",
        filename: "skyl_airdrop_entries.csv",
    });
});

bot.launch();
console.log("Bot is running...");