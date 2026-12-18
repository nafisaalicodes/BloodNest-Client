"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin } from "lucide-react";

interface DonationRequestItem {
  _id: string;
  recipientName: string;
  hospitalName: string;
  bloodGroup: string;
  recipientDistrict: string;
  recipientUpazila: string;
  donationDate: string;
  donationStatus: "pending" | "inprogress" | "done" | "canceled";
}

const FALLBACK_REQUESTS: DonationRequestItem[] = [
  {
    _id: "sample-1",
    recipientName: "Rafiqul Islam",
    hospitalName: "Dhaka Medical College",
    bloodGroup: "O+",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Shahbagh",
    donationDate: "2026-12-18",
    donationStatus: "pending",
  },
  {
    _id: "sample-2",
    recipientName: "Farhana Yasmin",
    hospitalName: "Chattogram Medical Hospital",
    bloodGroup: "A-",
    recipientDistrict: "Chattogram",
    recipientUpazila: "Panchlaish",
    donationDate: "2026-12-19",
    donationStatus: "inprogress",
  },
  {
    _id: "sample-3",
    recipientName: "Tanvir Ahmed",
    hospitalName: "Sylhet MAG Osmani Medical",
    bloodGroup: "B+",
    recipientDistrict: "Sylhet",
    recipientUpazila: "Sadar",
    donationDate: "2026-12-20",
    donationStatus: "pending",
  },
  {
    _id: "sample-4",
    recipientName: "Nusrat Jahan",
    hospitalName: "Square Hospital",
    bloodGroup: "AB+",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Dhanmondi",
    donationDate: "2026-12-21",
    donationStatus: "inprogress",
  },
];

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function UrgentRequestsSection() {
  const [requests, setRequests] =
    useState<DonationRequestItem[]>(FALLBACK_REQUESTS);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return;

    const controller = new AbortController();

    async function loadRequests() {
      try {
        const res = await fetch(`${apiUrl}/api/donation-requests`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = await res.json();
        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          const active = json.data
            .filter(
              (item: DonationRequestItem) =>
                item.donationStatus === "pending" ||
                item.donationStatus === "inprogress"
            )
            .slice(0, 4);

          if (active.length > 0) {
            setRequests(active);
          }
        }
      } catch {
        // Keep curated fallback requests when backend is offline or unreachable
      }
    }

    loadRequests();
    return () => controller.abort();
  }, []);

  return (
    <section
      id="requests"
      className="bg-light-surface-container-low py-16 lg:py-20 border-y border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="font-headline text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-bold tracking-[-0.4px] lg:tracking-[-0.6px] text-light-on-surface text-balance">
              People Need Your Help
            </h2>
            <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-light-on-surface-variant text-pretty">
              Be the reason someone gets another chance at life.
            </p>
          </div>
          <Link
            href="/donation-requests"
            className="self-start md:self-auto inline-flex items-center justify-center gap-2 rounded-full bg-light-surface text-light-primary border border-light-primary px-6 py-2.5 font-label text-[15px] leading-[20px] font-semibold hover:bg-light-surface-container hover:-translate-y-0.5 transition-[transform,background-color] duration-150"
          >
            <span>View All Requests</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {requests.map((req) => {
            const isInProgress = req.donationStatus === "inprogress";
            const detailsHref = req._id.startsWith("sample-")
              ? "/donation-requests"
              : `/donation-requests/${req._id}`;

            return (
              <article
                key={req._id}
                className="h-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200 flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col gap-4">
                  <header className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-headline text-[20px] leading-[28px] font-bold tracking-[-0.2px] text-light-on-surface truncate">
                        {req.recipientName}
                      </h3>
                      <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant line-clamp-1">
                        {req.hospitalName}
                      </p>
                    </div>
                    <span className="inline-flex items-center justify-center rounded-full bg-light-primary-container text-light-on-primary-container px-3 py-1 font-mono text-[14px] leading-[18px] font-bold shrink-0">
                      {req.bloodGroup}
                    </span>
                  </header>

                  <div className="flex flex-col gap-2 text-light-on-surface-variant">
                    <div className="flex items-center gap-2">
                      <MapPin
                        className="w-4 h-4 text-light-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-body text-[14px] leading-[20px] truncate">
                        {req.recipientDistrict}, {req.recipientUpazila}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar
                        className="w-4 h-4 text-light-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-body text-[14px] leading-[20px] tabular-nums">
                        {formatDate(req.donationDate)}
                      </span>
                    </div>
                  </div>
                </div>

                <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-2">
                  {isInProgress ? (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1.5 rounded-full bg-success-container text-on-success-container px-3 py-1 font-label text-[12px] leading-[16px] font-semibold"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-success"
                        aria-hidden="true"
                      />
                      <span>In Progress</span>
                    </span>
                  ) : (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1.5 rounded-full bg-warning-container text-on-warning-container px-3 py-1 font-label text-[12px] leading-[16px] font-semibold"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-warning"
                        aria-hidden="true"
                      />
                      <span>Pending</span>
                    </span>
                  )}

                  <Link
                    href={detailsHref}
                    className="inline-flex items-center gap-1 font-label text-[13px] leading-[18px] font-semibold text-light-primary hover:text-light-secondary transition-colors duration-150"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </footer>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
