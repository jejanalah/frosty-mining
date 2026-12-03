import { NextRequest } from "next/server";
import { validateTelegramInitData } from "@/lib/telegram";

export function getTelegramUser(request: NextRequest) {
  const initData = request.headers.get("x-telegram-init-data");
  if (!initData) throw new Error("Missing Telegram initData");
  return validateTelegramInitData(initData);
}
