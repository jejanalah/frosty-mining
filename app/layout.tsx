import type { Metadata } from "next";
import "./globals.css";
import { TonProvider } from "@/components/TonProvider";

export const metadata: Metadata = {
  title: "FROSTY Mining",
  description: "Mine $FROSTY in the TON ecosystem.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><TonProvider>{children}</TonProvider></body></html>;
}
