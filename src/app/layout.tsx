import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "./site.css";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import BackToTop from "@/components/layout/BackToTop";
import { ToastProvider } from "@/components/ui/Toast";

const ubuntu = Ubuntu({ subsets: ["latin"], weight: ["300", "400", "500", "700"], variable: "--font-ubuntu" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title: { default: "Builders Terminal | Home", template: "%s | Builders Terminal" },
  description:
    "Post a job for free and we'll find local tradesmen for you. Builders, plumbers, electricians, roofers and more across London.",
  openGraph: { siteName: "Builders Terminal", type: "website", locale: "en_GB" },
};

// The "Builders Terminal Website Chat" bubble from GoHighLevel, as on the live site. Set to "" to hide it.
const chatWidget = process.env.NEXT_PUBLIC_GHL_CHAT_WIDGET_ID ?? "6b250dadd600373a2e088680";
const pixel = process.env.NEXT_PUBLIC_FB_PIXEL_ID;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={ubuntu.variable}>
      <body className="flex min-h-screen flex-col antialiased">
        <ToastProvider>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
          <BackToTop />
        </ToastProvider>
        {chatWidget ? (
          <Script
            src="https://widgets.leadconnectorhq.com/loader.js"
            data-resources-url="https://widgets.leadconnectorhq.com/chat-widget/loader.js"
            data-widget-id={chatWidget}
            strategy="lazyOnload"
          />
        ) : null}
        {pixel ? (
          <Script id="fb-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
