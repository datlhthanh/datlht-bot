import { getReceiverInfo } from "../services/receiver-info.service.js";
import { ALLOWED_GROUP_ID } from "../utils/constants.utils.js";

export function receiverInfoHandler(bot) {
  bot.on("message:text", async (ctx, next) => {
    if (ctx.chat?.id !== ALLOWED_GROUP_ID) {
      return;
    }

    const text = ctx.message.text.trim();
    const lines = text.split("\n").map((line) => line.trim());
    const lastLine = lines[lines.length - 1].toLowerCase();

    if (lastLine !== "info") return next();

    const orderLines = lines.slice(0, -1).filter(Boolean);
    if (orderLines.length === 0) {
      return ctx.reply("Vui lòng nhập ít nhất một mã đơn trước chữ info.");
    }

    const orderCodes = [
      ...new Set(orderLines.map((line) => line.toUpperCase())),
    ];

    for (const orderCode of orderCodes) {
      let receiver;
      try {
        receiver = await getReceiverInfo(orderCode);
      } catch (error) {
        console.error(`Error receiver info ${orderCode}:`, error);
        const response = error?.apiResponse ?? {
          message: error instanceof Error ? error.message : String(error),
        };
        await ctx.reply(
          `${orderCode}:\n${JSON.stringify(response, null, 2)}`,
          {
            reply_parameters: { message_id: ctx.message.message_id },
          },
        );
        continue;
      }

      await ctx.reply(
        `📦 ${orderCode}\n👤 ${receiver.name}\n📞 ${receiver.phone}`,
        {
          reply_parameters: { message_id: ctx.message.message_id },
        },
      );
    }
  });
}
