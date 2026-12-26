import { getToken } from "./token.service.js";

const SENDER_INFO_URL =
  "https://fe-post-prd-api.ghn.vn/oms/v1/order/information";

export async function getSenderInfo(orderCode) {
  const token = await getToken();

  let res;
  try {
    res = await fetch(
      `${SENDER_INFO_URL}?orderCode=${encodeURIComponent(orderCode)}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          authorization: token,
        },
        signal: AbortSignal.timeout(10_000),
      },
    );
  } catch {
    throw new Error("Không kết nối được tới GHN, thử lại sau.");
  }

  const result = await res.json().catch(() => null);

  if (!res.ok || result?.status !== "OK" || !Array.isArray(result.data)) {
    const error = new Error(
      result?.message || `GHN trả về lỗi HTTP ${res.status || "không rõ"}`,
    );
    error.apiResponse = result;
    throw error;
  }

  const order = result.data.find((item) => item?.orderCode === orderCode);
  const data = order ?? result.data[0];
  const picking = data?.opsOrder?.picking;
  const moneyCollectReceiver = data?.moneyInfo?.money_collect_receiver;

  if (!picking?.name || !picking?.phone || !picking?.address) {
    const error = new Error("GHN không trả về đủ thông tin người gửi.");
    error.apiResponse = result;
    throw error;
  }

  return {
    name: picking.name,
    phone: picking.phone,
    address: picking.address,
    moneyCollectReceiver:
      typeof moneyCollectReceiver === "number" ? moneyCollectReceiver : null,
  };
}
