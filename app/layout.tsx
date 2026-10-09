import type {Metadata} from "next";
import "./globals.css";
import {DemoProvider} from "./demo-context";

export const metadata:Metadata={
 metadataBase:new URL("https://ember-and-oak-hits-demo-3.dbjerkhoel.chatgpt.site"),
 title:{default:"EMBER & OAK · Fire-Driven Street Food & Catering",template:"%s · EMBER & OAK"},
 description:"A fictional premium food truck, catering and events demonstration by Hands in the Smoke.",
 alternates:{canonical:"/"},
 openGraph:{type:"website",siteName:"EMBER & OAK",title:"EMBER & OAK · Fire. Flavor. Gather.",description:"Premium fictional mobile kitchen, catering and events.",url:"/",images:[{url:"/hero-truck.png",alt:"EMBER & OAK fictional food truck at dusk"}]},
 twitter:{card:"summary_large_image",title:"EMBER & OAK",description:"Fire-driven street food, catering and gatherings.",images:["/hero-truck.png"]},
 icons:{icon:"/favicon.svg",shortcut:"/favicon.svg"},
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><DemoProvider>{children}</DemoProvider></body></html>}
