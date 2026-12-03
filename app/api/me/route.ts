import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTelegramUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const tg = getTelegramUser(request);
    const user = await prisma.user.upsert({
      where: { telegramId: String(tg.id) },
      update: { username: tg.username, firstName: tg.first_name },
      create: { telegramId: String(tg.id), username: tg.username, firstName: tg.first_name }
    });
    const active = await prisma.miningSession.findFirst({ where: { userId: user.id, claimedAt: null }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ profile: { balance: user.balance.toString(), totalMined: user.totalMined.toString(), miningPower: user.miningPower.toString(), username: user.username, walletAddress: user.walletAddress, activeSession: active ? { startedAt: active.startedAt.toISOString(), endsAt: active.endsAt.toISOString() } : null } });
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Unauthorized" }, { status: 401 }); }
}
