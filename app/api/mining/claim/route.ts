import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTelegramUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const tg = getTelegramUser(request);
    const user = await prisma.user.findUnique({ where: { telegramId: String(tg.id) } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    const session = await prisma.miningSession.findFirst({ where: { userId: user.id, claimedAt: null }, orderBy: { createdAt: "desc" } });
    if (!session) return NextResponse.json({ error: "No active mining session." }, { status: 404 });
    if (Date.now() < session.endsAt.getTime()) return NextResponse.json({ error: "Mining session is not finished yet." }, { status: 409 });
    const hours = Math.max(0, (session.endsAt.getTime() - session.startedAt.getTime()) / 3600000);
    const reward = session.ratePerHour.mul(hours);
    const updated = await prisma.$transaction(async tx => {
      await tx.miningSession.update({ where: { id: session.id }, data: { claimedAt: new Date() } });
      const u = await tx.user.update({ where: { id: user.id }, data: { balance: { increment: reward }, totalMined: { increment: reward } } });
      await tx.ledgerEntry.create({ data: { userId: user.id, type: "MINING_REWARD", amount: reward, note: "Completed mining session" } });
      return u;
    });
    return NextResponse.json({ message: `Claimed ${reward.toString()} $FROSTY points.`, profile: { balance: updated.balance.toString(), totalMined: updated.totalMined.toString(), miningPower: updated.miningPower.toString(), activeSession: null } });
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Unable to claim reward" }, { status: 400 }); }
}
