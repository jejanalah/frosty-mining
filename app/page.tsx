 'use client';
import { useEffect, useState } from "react";
import { useTonConnectUI } from "@tonconnect/ui-react";

type Profile = { balance: string; totalMined: string; miningPower: string; activeSession: null | { endsAt: string; startedAt: string }; walletAddress?: string | null; username?: string | null };
declare global { interface Window { Telegram?: { WebApp?: { initData?: string; ready?: () => void; expand?: () => void } } } }

export default function Home() {
  const [tonConnectUI] = useTonConnectUI();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Open this app inside Telegram to authenticate.");
  const [tick, setTick] = useState(Date.now());

  const initData = () => typeof window !== "undefined" ? window.Telegram?.WebApp?.initData || "" : "";
  async function api(path: string, method = "GET", body?: unknown) {
    const response = await fetch(path, { method, headers: { "Content-Type": "application/json", "x-telegram-init-data": initData() }, body: body ? JSON.stringify(body) : undefined });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");
    return data;
  }
  async function refresh() {
    if (!initData()) return;
    try { const data = await api("/api/me"); setProfile(data.profile); setMessage(""); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Could not load profile"); }
  }
  useEffect(() => {
    window.Telegram?.WebApp?.ready?.(); window.Telegram?.WebApp?.expand?.();
    refresh();
    const timer = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  async function action(path: string) {
    setBusy(true); setMessage("");
    try { const data = await api(path, "POST"); if (data.profile) setProfile(data.profile); else await refresh(); setMessage(data.message || "Success"); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Action failed"); }
    finally { setBusy(false); }
  }
  async function connectWallet() {
    try {
      await tonConnectUI.openModal();
    } catch { setMessage("Wallet connection could not be opened."); }
  }
  const remaining = profile?.activeSession ? Math.max(0, Math.floor((new Date(profile.activeSession.endsAt).getTime() - tick) / 1000)) : 0;
  const time = `${String(Math.floor(remaining/3600)).padStart(2,"0")}:${String(Math.floor((remaining%3600)/60)).padStart(2,"0")}:${String(remaining%60).padStart(2,"0")}`;

  return <main className="shell">
    <header className="top"><div className="brand">❄ FROSTY</div><div className="pill">TON BLOCKCHAIN</div></header>
    <section className="hero">
      <div className="snow">☃️</div><div className="muted">YOUR MINING BALANCE</div>
      <div className="balance">{Number(profile?.balance || 0).toFixed(2)} <span style={{fontSize:16,color:"#9edfff"}}>$FROSTY</span></div>
      <div className="muted">Mine today. Build tomorrow.</div>
      {profile?.activeSession ? <>
        <div className="section">MINING IN PROGRESS</div><div className="balance" style={{fontSize:27}}>{time}</div>
        <button className="primary" disabled={busy || remaining > 0} onClick={() => action("/api/mining/claim")}>{remaining > 0 ? "MINING..." : "CLAIM REWARD"}</button>
      </> : <button className="primary" disabled={busy || !initData()} onClick={() => action("/api/mining/start")}>⛏ START MINING</button>}
      {message && <div className="error">{message}</div>}
    </section>
    <div className="grid">
      <div className="tile"><div className="muted">TOTAL MINED</div><strong>{Number(profile?.totalMined || 0).toFixed(2)}</strong><div className="muted">$FROSTY</div></div>
      <div className="tile"><div className="muted">MINING POWER</div><strong>×{Number(profile?.miningPower || 1).toFixed(2)}</strong><div className="muted">Base multiplier</div></div>
    </div>
    <div className="section">TON WALLET</div>
    <div className="tile row"><div><strong style={{fontSize:15}}>Connect your wallet</strong><div className="muted">TON Connect</div></div><button className="smallbtn" onClick={connectWallet}>Connect</button></div>
    <div className="section">COMING NEXT</div>
    <div className="grid"><div className="tile">🎯<strong>Daily Tasks</strong><div className="muted">Complete missions</div></div><div className="tile">👥<strong>Referrals</strong><div className="muted">Grow the community</div></div><div className="tile">⚡<strong>Upgrades</strong><div className="muted">Boost mining power</div></div><div className="tile">🏆<strong>Leaderboard</strong><div className="muted">Compete with miners</div></div></div>
    <nav className="nav"><span>⌂ Home</span><span>⛏ Mining</span><span>🎯 Tasks</span><span>👥 Friends</span><span>👛 Wallet</span></nav>
    <p className="fine">Mining rewards shown here are in-app points until a $FROSTY token contract and distribution process are deployed. Never share your seed phrase or private key.</p>
  </main>;
}
