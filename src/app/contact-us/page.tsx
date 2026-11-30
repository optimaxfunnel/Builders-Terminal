import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Builders Terminal. Call +44 7779 991313 or send us a message.",
  alternates: { canonical: "/contact-us" },
};

export default function ContactPage() {
  return (
    <main className="bg-page py-14">
      <div className="container-bt max-w-[900px]">
        <div className="card relative mt-8 px-6 pt-16 pb-10 md:px-16">
          <span className="absolute -top-9 left-1/2 grid h-[72px] w-[72px] -translate-x-1/2 place-items-center rounded-full bg-white shadow-card">
            <svg viewBox="0 0 64 64" className="h-10 w-10" aria-hidden="true">
              <path d="M40 6c8 0 16 2 18 6 4 2 6 10 6 18L44 50H30L14 34V20z" fill="#3d87eb" transform="rotate(-45 32 32) scale(.8) translate(8 4)" />
              <circle cx="38" cy="26" r="5" fill="#fff" />
              <path d="M16 40l-8 16 16-8z" fill="#00408e" />
            </svg>
          </span>
          <h1 className="text-center text-[24px] font-normal text-brand">Drop Us a Message</h1>
          <p className="mt-1 text-center text-[14px] text-muted">
            Or call us on <a className="text-brand" href="tel:+447779991313">+44 7779 991313</a>
          </p>
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
