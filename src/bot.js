import { Bot } from "grammy";
import { config } from "./app.config.js";
import { registerCommands } from "./commands/index.js";
import { printA5Handler } from "./handlers/print-a5.handler.js";
import { receiverInfoHandler } from "./handlers/receiver-info.handler.js";
import { senderInfoHandler } from "./handlers/sender-info.handler.js";

export const bot = new Bot(config.botToken);

registerCommands(bot);
printA5Handler(bot);
receiverInfoHandler(bot);
senderInfoHandler(bot);

bot.catch((err) => console.error("Lỗi bot:", err.error));
