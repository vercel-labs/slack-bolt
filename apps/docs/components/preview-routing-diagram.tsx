export const PreviewRoutingDiagram = () => (
  <figure
    aria-label="Preview deployment routing flow from incoming Slack request through slackPreviews lookup to a user preview, the workspace default, or Production"
    className="not-prose my-6 rounded-xl border border-gray-alpha-400 bg-background-100 p-4 sm:p-5"
  >
    <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,1fr)_20px_minmax(0,1.05fr)_26px_minmax(0,1.15fr)] md:gap-0">
      {/* Step 1: Incoming Request */}
      <div className="rounded-lg border border-gray-alpha-400 bg-background-200 p-3">
        <div className="mb-1.5 flex items-center justify-between gap-1.5">
          <span className="whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-wider text-gray-900">
            1. Request
          </span>
          <span className="shrink-0 whitespace-nowrap rounded border border-gray-alpha-400 bg-background-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-900">
            POST
          </span>
        </div>
        <p className="font-mono text-xs font-medium text-gray-1000">
          /api/slack/events
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-gray-900">
          Production verifies the Slack signature, then reads{" "}
          <code className="font-mono text-[11px] text-gray-1000">team_id</code>{" "}
          and acting{" "}
          <code className="font-mono text-[11px] text-gray-1000">user_id</code>{" "}
          when present.
        </p>
      </div>

      {/* Connector 1 -> 2 */}
      <div
        aria-hidden="true"
        className="flex items-center justify-center text-gray-900"
      >
        <svg
          className="hidden h-4 w-5 md:block"
          fill="none"
          viewBox="0 0 20 16"
        >
          <path
            d="M0 8H16M12.5 4L17 8L12.5 12"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
        <svg
          className="block h-5 w-5 md:hidden"
          fill="none"
          viewBox="0 0 20 20"
        >
          <path
            d="M10 2V17M5.5 13L10 17.5L14.5 13"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Step 2: Global Config Lookup */}
      <div className="rounded-lg border border-gray-alpha-400 bg-background-200 p-3">
        <div className="mb-1.5 flex items-center justify-between gap-1.5">
          <span className="whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-wider text-gray-900">
            2. Lookup
          </span>
          <span className="shrink-0 whitespace-nowrap rounded border border-gray-alpha-400 bg-background-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-900">
            JSON store
          </span>
        </div>
        <p className="font-mono text-xs font-medium text-gray-1000">
          slackPreviews[team_id]
        </p>
        <ol className="mt-1.5 space-y-1 text-xs leading-relaxed text-gray-900">
          <li>
            1. Match{" "}
            <code className="font-mono text-[11px] text-gray-1000">
              users[user_id]
            </code>
          </li>
          <li>
            2. Else workspace{" "}
            <code className="font-mono text-[11px] text-gray-1000">
              default
            </code>
          </li>
          <li>
            3. Else stay on Production
          </li>
        </ol>
      </div>

      {/* Connector 2 -> 3 (branching on desktop, down arrow on mobile) */}
      <div
        aria-hidden="true"
        className="flex items-center justify-center self-stretch text-gray-900"
      >
        <div className="relative hidden h-full w-full md:block">
          {/* Horizontal stem from Lookup to vertical bus */}
          <div className="absolute left-0 top-1/2 h-[1.5px] w-[10px] -translate-y-1/2 bg-current" />
          {/* Vertical bus spanning centers of row 1 (1/6) to row 3 (5/6) */}
          <div className="absolute bottom-[calc(16.666%+2px)] left-[10px] top-[calc(16.666%+2px)] w-[1.5px] bg-current" />
          {/* Three equal-height branch arrows aligned with the 3 equal-height destination cards */}
          <div className="grid h-full grid-rows-3 gap-2">
            {[0, 1, 2].map((idx) => (
              <div className="flex items-center pl-[10px]" key={idx}>
                <svg
                  className="h-3 w-4 shrink-0"
                  fill="none"
                  viewBox="0 0 16 12"
                >
                  <path
                    d="M0 6H13M9.5 2.5L13.5 6L9.5 9.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
            ))}
          </div>
        </div>
        <svg
          className="block h-5 w-5 md:hidden"
          fill="none"
          viewBox="0 0 20 20"
        >
          <path
            d="M10 2V17M5.5 13L10 17.5L14.5 13"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Step 3: Three equal-height Destinations */}
      <div className="grid grid-rows-3 gap-2">
        <div className="flex flex-col justify-center rounded-lg border border-gray-alpha-400 bg-background-200 px-3 py-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-xs font-medium text-gray-1000">
              User preview
            </span>
            <span className="shrink-0 whitespace-nowrap rounded border border-gray-alpha-400 bg-background-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-900">
              users[user_id]
            </span>
          </div>
          <p className="mt-1 text-xs leading-snug text-gray-900">
            Rewrites to that user&apos;s mapped Preview hostname.
          </p>
        </div>

        <div className="flex flex-col justify-center rounded-lg border border-gray-alpha-400 bg-background-200 px-3 py-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-xs font-medium text-gray-1000">
              Workspace default
            </span>
            <span className="shrink-0 whitespace-nowrap rounded border border-gray-alpha-400 bg-background-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-900">
              default
            </span>
          </div>
          <p className="mt-1 text-xs leading-snug text-gray-900">
            Rewrites unmapped users and userless workspace events.
          </p>
        </div>

        <div className="flex flex-col justify-center rounded-lg border border-dashed border-gray-alpha-400 bg-background-100 px-3 py-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-xs font-medium text-gray-1000">
              Production
            </span>
            <span className="shrink-0 whitespace-nowrap rounded border border-gray-alpha-400 bg-background-200 px-1.5 py-0.5 font-mono text-[10px] text-gray-900">
              local handler
            </span>
          </div>
          <p className="mt-1 text-xs leading-snug text-gray-900">
            No route,{" "}
            <code className="font-mono text-[11px] text-gray-1000">
              &quot;production&quot;
            </code>
            , checks, lifecycle, or org-wide installs.
          </p>
        </div>
      </div>
    </div>

    <figcaption className="mt-3.5 border-t border-gray-alpha-400 pt-2.5 text-xs text-gray-900">
      Rewritten requests forward the original signed raw body and, when{" "}
      <code className="font-mono text-[11px] text-gray-1000">
        SLACK_TRUSTED_SOURCES=1
      </code>
      , a Trusted Sources OIDC token. The Preview Deployment verifies the Slack
      signature again before running Bolt listeners.
    </figcaption>
  </figure>
);
