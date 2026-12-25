import { config } from "../app.config.js";
import { getToken } from "./token.service.js";

const RECEIVER_INFO_URL =
  "https://nhanh-api.ghn.vn/api/lastmile/order/search/receiver-info";

export async function getReceiverInfo(orderCode) {
  const token = await getToken();

  let res;
  try {
    res = await fetch(RECEIVER_INFO_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36",
        "x-warehouseid": config.gxt.warehouseId,
        authorization: token,
      },
      body: JSON.stringify({ order_code: orderCode }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error("Không kết nối được tới GHN, thử lại sau.");
  }

  const result = await res.json().catch(() => null);

  if (!res.ok || result?.code !== 200 || !result.data) {
    const error = new Error(
      result?.message || `GHN trả về lỗi HTTP ${res.status || "không rõ"}`,
    );
    error.apiResponse = result;
    throw error;
  }

  const { receiver_name: name, receiver_phone: phone } = result.data;
  if (!name || !phone) {
    const error = new Error("GHN không trả về đủ thông tin người nhận.");
    error.apiResponse = result;
    throw error;
  }

  return { name, phone };
}
