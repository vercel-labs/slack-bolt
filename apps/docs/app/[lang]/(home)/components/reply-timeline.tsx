export const ReplyTimeline = () => (
  <div
    role="img"
    aria-label="Example: the function acknowledges a Slack webhook with 200 OK before the three-second deadline. It then generates the report while waitUntil keeps it running. At ten seconds, it sends the report to Slack and finishes."
    className="overflow-hidden rounded-2xl border border-gray-alpha-400 bg-gray-100 bg-[radial-gradient(circle,var(--dot)_1px,transparent_1px)] bg-[size:18px_18px] p-4 text-[13px] text-gray-1000 [--dot:var(--ds-gray-alpha-500)] sm:p-8 dark:bg-background-200 dark:[--dot:var(--ds-gray-alpha-400)]"
  >
    <div className="rounded-xl border border-gray-alpha-400 bg-background-100 dark:bg-gray-100">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-gray-alpha-400 px-4 py-3 sm:px-5">
        <span className="flex items-center gap-2 font-medium">
          <svg aria-hidden="true" width="16" height="14" viewBox="0 0 16 14">
            <path fill="currentColor" d="M8 0 16 14H0Z" />
          </svg>
          Vercel Function
        </span>
        <span
          className="hidden font-mono text-xs text-gray-900 sm:block"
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
          <div className="relative flex justify-between font-mono tabular-nums text-gray-900">
            <span>0s</span>
            <span className="absolute left-[30%] -translate-x-[1ch]">
              3s{" "}
              <span className="font-sans">· Reply deadline</span>
            </span>
            <span>10s</span>
          </div>
          <div className="relative mt-1.5 flex h-5 justify-between border-t border-gray-alpha-500">
            {Array.from({ length: 41 }, (_, i) => (
              <span
                key={i}
                className={
                  i % 4 === 0
                    ? "h-2 w-px bg-gray-alpha-700"
                    : "h-1 w-px bg-gray-alpha-500"
                }
              />
            ))}
            <span className="absolute inset-y-0 left-[30%] border-l border-dashed border-gray-alpha-900" />
          </div>

          <ol
            className="grid grid-cols-[max(3.5rem,17.5%)_1fr] gap-1.5 font-mono sm:gap-2"
            translate="no"
          >
            <li className="grid justify-items-center gap-1 rounded-l-lg rounded-r-sm bg-gray-1000 py-2 text-background-100">
              <code className="font-medium">ack()</code>
              <span className="whitespace-nowrap opacity-70">200 OK</span>
            </li>
            <li
              className="relative grid gap-1 rounded-l-sm rounded-r-lg border border-blue-700/70 bg-blue-700/15 px-2.5 py-2 sm:px-4"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(135deg, color-mix(in oklab, var(--ds-blue-900) 14%, transparent) 0 1px, transparent 1px 7px)",
              }}
            >
              <code className="text-blue-900">waitUntil()</code>
              <code>generateReport()</code>
              {/* Runs from the end of the span, out of the function, to the
                  Slack message: card padding + card border + gap. */}
              <span className="absolute top-[calc(100%+1px)] right-6 h-[53px] w-px bg-blue-700 sm:right-10 sm:h-[57px]">
                <span className="absolute -bottom-1 left-1/2 size-[7px] -translate-x-1/2 rounded-full bg-blue-900" />
              </span>
            </li>
          </ol>
        </div>
      </div>
    </div>
    <ReportMessage />
  </div>
);

function SlackIcon() {
  return (
    <div className="grid size-6 shrink-0 place-items-center rounded-md bg-white ring-1 ring-gray-alpha-400 sm:size-7">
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
    <div className="mt-8 ml-auto rounded-xl border border-gray-alpha-400 bg-background-100 sm:w-[88%] dark:bg-gray-100">
      <div className="border-b border-gray-alpha-400 px-4 py-2.5 font-medium">
        <span className="mr-1 text-gray-700">#</span>reports
      </div>
      <div className="flex gap-3 p-4">
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-gray-1000 text-background-100">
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
            <span className="rounded bg-gray-alpha-200 px-1 text-[10px] text-gray-900">
              APP
            </span>
            <span className="text-xs text-gray-900">Just now</span>
          </div>
          <p className="mt-1">Your weekly report is ready.</p>
          <div className="mt-2.5 flex items-center gap-2.5 rounded-lg border border-gray-alpha-400 p-2.5">
            <svg
              aria-hidden="true"
              className="shrink-0 text-gray-900"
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
