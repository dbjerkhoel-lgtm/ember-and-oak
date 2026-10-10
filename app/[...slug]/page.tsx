import type { Metadata } from "next";
import SiteApp from "../site-app";
const titles: Record<string, string> = {
  menu: "Menu",
  order: "Order Food",
  catering: "Catering & Private Events",
  events: "Pop-Ups & Events",
  "find-us": "Find the Truck",
  "our-story": "Our Story",
  contact: "Contact",
  "track-order": "Track Order",
  "track-booking": "Track Catering",
  admin: "Owner Command Center",
};
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const route = slug.join("/");
  const privateRoute = ["admin", "track-order", "track-booking"].includes(
    slug[0],
  );
  const publicUrl = `/${route}`;
  return {
    title: titles[route] || "EMBER & OAK",
    alternates: { canonical: privateRoute ? undefined : publicUrl },
    openGraph: privateRoute ? undefined : { url: publicUrl },
    robots: privateRoute
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
export default function CatchAll() {
  return <SiteApp />;
}
