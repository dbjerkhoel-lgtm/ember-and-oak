import type { Metadata } from "next";
import "./globals.css";
import "./ember-editorial.css";
import "./command-center-visual.css";
import { DemoProvider } from "./demo-context";

export const metadata: Metadata = {
  metadataBase: new URL("https://ember-and-oak.handsinthesmoke.com"),
  title: {
    default: "EMBER & OAK · Fire-Driven Street Food & Catering",
    template: "%s · EMBER & OAK",
  },
  description:
    "A fictional premium food truck, catering and events demonstration by Hands in the Smoke.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "EMBER & OAK",
    title: "EMBER & OAK · Fire. Flavor. Gather.",
    description: "Premium fictional mobile kitchen, catering and events.",
    url: "/",
    images: [
      {
        url: "/hero-truck.png",
        alt: "EMBER & OAK fictional food truck at dusk",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EMBER & OAK · Fire. Flavor. Gather.",
    description:
      "A fictional premium food truck, catering and events demonstration by Hands in the Smoke.",
    images: [
      {
        url: "/hero-truck.png",
        alt: "EMBER & OAK fictional food truck at dusk",
      },
    ],
  },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Share the server render time with the browser for an identical hydration snapshot.
  // eslint-disable-next-line react-hooks/purity
  const initialClock = Date.now();
  return (
    <html lang="en">
      <body>
        <DemoProvider initialClock={initialClock}>{children}</DemoProvider>
      </body>
    </html>
  );
}
