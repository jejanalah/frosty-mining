import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTelegramUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const tg = getTelegramUser(request);
    const user = await prisma.user.upsert({ where: { telegramId: String(tg.id) }, update: {}, create: { telegramId: String(tg.id), username: tg.username, firstName: tg.first_name } });
    const existing = await prisma.miningSession.findFirst({ where: { userId: user.id, claimedAt: null } });
    if (existing) return NextResponse.json({ error: "You already have an active mining session." }, { status: 409 });
    const hours = Math.min(24, Math.max(1, Number(process.env.MINING_SESSION_HOURS || 8)));
    const rate = Math.max(0, Number(process.env.MINING_RATE_PER_HOUR || 10)) * Number(user.miningPower);
    await prisma.miningSession.create({ data: { userId: user.id, endsAt: new Date(Date.now() + hours * 3600000), ratePerHour: rate } });
    return NextResponse.json({ message: "Mining session started. Come back when the timer ends." });
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Unable to start mining" }, { status: 400 }); }
}
