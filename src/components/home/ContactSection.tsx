"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";

export default function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <section
      id="contact"
      className="bg-light-surface-container-low py-16 lg:py-20 border-t border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col gap-3">
          <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.4px] lg:tracking-[-0.6px] text-light-on-surface text-balance">
            Contact Us
          </h2>
          <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-light-on-surface-variant text-pretty">
            Need urgent assistance finding a donor or have questions about
            BloodNest? Reach our coordinator team anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Contact Number & Support Details */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6 bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-7 shadow-sm">
            <div className="flex flex-col gap-6">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1 font-label text-[12px] font-semibold mb-3">
                  24/7 Emergency Blood Desk
                </span>
                <h3 className="font-headline text-[22px] leading-[30px] font-bold text-light-on-surface">
                  Direct Helpline & Office
                </h3>
                <p className="mt-2 font-body text-[15px] leading-[23px] text-light-on-surface-variant">
                  Call our emergency helpline for urgent blood coordination or
                  write to our support desk for general inquiries.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <a
                  href="tel:+8801711000123"
                  className="flex items-start gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 hover:border-light-primary/40 transition-colors"
                >
                  <span
                    className="w-11 h-11 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Phone className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      Emergency Contact Number
                    </p>
                    <p className="font-headline text-[18px] font-bold text-light-on-surface tabular-nums mt-0.5">
                      +880 1711-000123
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4">
                  <span
                    className="w-11 h-11 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Mail className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      Support Email
                    </p>
                    <p className="font-body text-[15px] font-medium text-light-on-surface mt-0.5">
                      support@bloodnest.org
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4">
                  <span
                    className="w-11 h-11 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <MapPin className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-label text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      Coordination Hub
                    </p>
                    <p className="font-body text-[15px] text-light-on-surface mt-0.5">
                      House 42, Road 11, Dhanmondi, Dhaka 1209
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-4 border-t border-light-outline-variant font-body text-[13px] text-light-on-surface-variant">
              <Clock
                className="w-4 h-4 text-light-primary shrink-0"
                aria-hidden="true"
              />
              <span>
                Volunteer helpline active 24/7 for emergency hospital requests.
              </span>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-7 shadow-sm flex flex-col justify-between">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-name"
                    className="font-label text-[13px] font-semibold text-light-on-surface"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (submitted) setSubmitted(false);
                    }}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-email"
                    className="font-label text-[13px] font-semibold text-light-on-surface"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (submitted) setSubmitted(false);
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-subject"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    if (submitted) setSubmitted(false);
                  }}
                  placeholder="Urgent request support, donor verification, or feedback"
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-message"
                  className="font-label text-[13px] font-semibold text-light-on-surface"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (submitted) setSubmitted(false);
                  }}
                  placeholder="Share how our volunteer team can help you..."
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 resize-y"
                />
              </div>

              {submitted && (
                <div
                  role="status"
                  className="flex items-center gap-2.5 rounded-xl bg-success-container text-on-success-container px-4 py-3 font-body text-[14px]"
                >
                  <CheckCircle2
                    className="w-5 h-5 text-success shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Thank you for reaching out! Our BloodNest coordinator desk
                    has received your message and will respond shortly.
                  </span>
                </div>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3.5 font-label text-[15px] leading-[20px] font-semibold shadow-sm hover:bg-light-secondary hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,background-color,box-shadow] duration-150 cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
