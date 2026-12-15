export const ReplyTimeline = () => (
  <div
    role="img"
    aria-label="Example: the function acknowledges a Slack webhook with 200 OK before the three-second deadline. It then generates the report while waitUntil keeps it running. At ten seconds, it sends the report to Slack and finishes."
    className="overflow-hidden rounded-2xl border border-white/10 bg-[#050505] p-4 text-[13px] text-white sm:p-8"
    style={{
      backgroundImage:
        "radial-gradient(circle, rgba(255,255,255,0.14) 1px, transparent 1px)",
      backgroundSize: "18px 18px",
    }}
  >
    <div className="rounded-xl border border-white/15 bg-[#141414] shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 px-4 py-3 sm:px-5">
        <span className="flex items-center gap-2 font-medium">
          <svg aria-hidden="true" width="16" height="14" viewBox="0 0 16 14">
            <path fill="currentColor" d="M8 0 16 14H0Z" />
          </svg>
          Vercel Function
        </span>
        <span
          className="hidden font-mono text-xs text-white/65 sm:block"
          translate="no"
        >
          POST /api/slack/events
        </span>
      </div>

      <div className="px-3 py-5 sm:px-5 sm:py-6">
        <div className="flex items-center gap-2.5 font-medium">
          <SlackIcon />
          Slack webhook received
        </div>

        <div className="mt-6 text-[11px] sm:text-xs">
          <div className="relative flex justify-between font-mono tabular-nums text-white/70">
            <span>0s</span>
            <span className="absolute left-[30%] -translate-x-[1ch]">
              3s{" "}
              <span className="font-sans text-white/70">· Reply deadline</span>
            </span>
            <span>10s</span>
          </div>
          <div className="relative mt-1.5 flex h-5 justify-between border-t border-white/20">
            {Array.from({ length: 41 }, (_, i) => (
              <span
                key={i}
                className={
                  i % 4 === 0 ? "h-2 w-px bg-white/40" : "h-1 w-px bg-white/20"
                }
              />
            ))}
            <span className="absolute inset-y-0 left-[30%] border-l border-dashed border-white/60" />
          </div>

          <ol
            className="grid grid-cols-[max(3.5rem,17.5%)_1fr] gap-1.5 font-mono sm:gap-2"
            translate="no"
          >
            <li className="grid justify-items-center gap-1 rounded-l-lg rounded-r-sm border border-[#56dba0]/40 bg-[#56dba0]/10 py-2 text-[#56dba0]">
              <code>ack()</code>
              <span className="whitespace-nowrap">200 OK</span>
            </li>
            <li className="flex items-center gap-2 rounded-l-sm rounded-r-lg border border-[#4c9dff]/50 bg-[#2f6bff]/20 px-2 py-2 text-[#b6d6ff] sm:px-4">
              <div className="grid gap-1">
                <code className="text-[#8cbeff]">waitUntil()</code>
                <code>generateReport()</code>
              </div>
              <span className="flex-1 border-t-2 border-dotted border-[#4c9dff]/60" />
              <span className="flex items-center gap-1 font-sans font-medium text-[#56dba0]">
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle cx="8" cy="8" r="7" />
                  <path
                    d="m4.5 8 2.25 2.25L11.5 5.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="hidden min-[380px]:inline">Done</span>
              </span>
            </li>
          </ol>
        </div>
      </div>
    </div>
    <div className="relative mr-6 ml-auto h-8 w-px bg-[#4c9dff] sm:mr-10">
      <span className="absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 rotate-45 border-r border-b border-[#4c9dff]" />
    </div>
    <ReportMessage />
  </div>
);

function SlackIcon() {
  return (
    <div className="grid size-6 shrink-0 place-items-center rounded-md bg-white sm:size-7">
      <svg aria-hidden="true" className="size-4 sm:size-5" viewBox="0 0 32 32">
        {["#36C5F0", "#2EB67D", "#ECB22E", "#E01E5A"].map((fill, i) => (
          <path
            key={fill}
            fill={fill}
            transform={`rotate(${90 * i} 16 16)`}
            d="M12 1a3.4 3.4 0 0 0 0 6.8h3.4V4.4A3.4 3.4 0 0 0 12 1ZM4.4 8.6a3.4 3.4 0 0 0 0 6.8H12a3.4 3.4 0 1 0 0-6.8Z"
          />
        ))}
      </svg>
    </div>
  );
}

function ReportMessage() {
  return (
    <div className="ml-auto rounded-xl border border-white/15 bg-[#141414] shadow-xl sm:w-[88%]">
      <div className="border-b border-white/10 px-4 py-2.5 font-medium">
        <span className="mr-1 text-white/60">#</span>reports
      </div>
      <div className="flex gap-3 p-4">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-black">
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="currentColor"
          >
            <rect x="1" y="10" width="4" height="7" rx="1" />
            <rect x="7" y="1" width="4" height="16" rx="1" />
            <rect x="13" y="6" width="4" height="11" rx="1" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium">Reports</span>
            <span className="rounded bg-white/10 px-1 text-[10px] text-white/70">
              APP
            </span>
            <span className="text-xs text-white/65">Just now</span>
          </div>
          <p className="mt-1 text-white/90">Your weekly report is ready.</p>
          <div className="mt-2.5 flex items-center gap-2.5 rounded-lg border border-white/15 p-2.5">
            <svg
              aria-hidden="true"
              className="shrink-0 text-[#56dba0]"
              width="22"
              height="26"
              viewBox="0 0 22 26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            >
              <path d="M3 1h10l7 7v15a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2ZM13 1v7h7" />
              <path d="M5 12h11v8H5zM5 16h11M9 12v8" />
            </svg>
            <span className="truncate font-medium">weekly-report.csv</span>
          </div>
        </div>
      </div>
    </div>
  );
}
