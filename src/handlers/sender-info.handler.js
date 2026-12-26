import { getSenderInfo } from "../services/sender-info.service.js";
import { ALLOWED_GROUP_ID } from "../utils/constants.utils.js";

const formatVnd = (amount) =>
  `${new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 0,
  }).format(amount)} đ`;

export function senderInfoHandler(bot) {
  bot.on("message:text", async (ctx, next) => {
    if (ctx.chat?.id !== ALLOWED_GROUP_ID) {
      return;
    }

    const text = ctx.message.text.trim();
    const lines = text.split("\n").map((line) => line.trim());
    const lastLine = lines[lines.length - 1].toLowerCase();

    if (lastLine !== "infong") return next();

    const orderLines = lines.slice(0, -1).filter(Boolean);
    if (orderLines.length === 0) {
      return ctx.reply("Vui lòng nhập ít nhất một mã đơn trước chữ infong.");
    }

    const orderCodes = [
      ...new Set(orderLines.map((line) => line.toUpperCase())),
    ];

    for (const orderCode of orderCodes) {
      let sender;
      try {
        sender = await getSenderInfo(orderCode);
      } catch (error) {
        console.error(`Error sender info ${orderCode}:`, error);
        const response = error?.apiResponse ?? {
          message: error instanceof Error ? error.message : String(error),
        };
        await ctx.reply(`${orderCode}:\n${JSON.stringify(response, null, 2)}`, {
          reply_parameters: { message_id: ctx.message.message_id },
        });
        continue;
      }

      const money =
        sender.moneyCollectReceiver === null
          ? "Không có dữ liệu"
          : formatVnd(sender.moneyCollectReceiver);

      await ctx.reply(
        `📦 ${orderCode}\n\n👤 ${sender.name}\n📞 ${sender.phone}\n⛳️ ${sender.address}\n\n💰 ${money}`,
        {
          reply_parameters: { message_id: ctx.message.message_id },
        },
      );
    }
  });
}
