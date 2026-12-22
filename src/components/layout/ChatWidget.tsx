"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const STYLE_ID = "bt-hide-greeting";

/**
 * GoHighLevel chat bubble. The "Hi there!" greeting shows on the home page only: on other pages it
 * would sit on top of form buttons, so just the round chat button is shown there.
 */
export default function ChatWidget({ id }: { id: string }) {
  const showGreeting = usePathname() === "/";

  useEffect(() => {
    // The widget adds itself to the page a few seconds after load, so wait for it.
    const apply = () => {
      const root = document.querySelector("chat-widget")?.shadowRoot;
      if (!root) return false;
      let style = root.getElementById(STYLE_ID);
      if (!style) {
        style = document.createElement("style");
        style.id = STYLE_ID;
        root.appendChild(style);
      }
      style.textContent = showGreeting ? "" : ".lc_text-widget--prompt { display: none !important; }";
      return true;
    };
    if (apply()) return;
    const timer = setInterval(() => apply() && clearInterval(timer), 100);
    return () => clearInterval(timer);
  }, [showGreeting]);

  return (
    <Script
      src="https://widgets.leadconnectorhq.com/loader.js"
      data-resources-url="https://widgets.leadconnectorhq.com/chat-widget/loader.js"
      data-widget-id={id}
      strategy="lazyOnload"
    />
  );
}
