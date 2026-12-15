import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Previews = () => (
  <div
    aria-label="Example: you and a teammate ask the same Slack app who is on call, in the same channel. Production answers your teammate with the current one-line reply. Your preview answers you with your branch’s new reply, which adds the shift details and a button to page the person on call."
    role="img"
    className="overflow-hidden rounded-2xl border border-gray-alpha-400 bg-gray-100 bg-[radial-gradient(circle,var(--dot)_1px,transparent_1px)] bg-[size:18px_18px] p-4 text-[13px] text-gray-1000 [--dot:var(--ds-gray-alpha-500)] sm:p-8 dark:bg-background-200 dark:[--dot:var(--ds-gray-alpha-400)]"
  >
    <div className="w-[94%] sm:w-[84%]">
      <Window label="Production">
        <Message
          avatar={<Avatar className="bg-[#b4532a] text-white">M</Avatar>}
          name="Maya Chen"
          time="11:04 AM"
        >
          <Question />
        </Message>
        <Message app avatar={<AppAvatar />} name="On-Call" time="11:04 AM">
          <Answer />
        </Message>
      </Window>
    </div>
    <div className="relative -mt-8 ml-auto w-[94%] sm:w-[84%]">
      <Window active branch="add-page-button" label="Preview">
        <Message
          avatar={<Avatar className="bg-[#2a7d6b] text-white">Y</Avatar>}
          name="You"
          time="11:05 AM"
        >
          <Question />
        </Message>
        <Message app avatar={<AppAvatar />} name="On-Call" time="11:05 AM">
          <Answer />
          <p className="mt-0.5 text-gray-900 text-xs">
            Until Mon 9:00 AM · Next up: Priya Shah
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2 font-medium">
            <span className="rounded border border-[#007a5a] bg-[#007a5a] px-3 py-1 text-white">
              Page Sam
            </span>
            <span className="rounded border border-gray-alpha-600 px-3 py-1 dark:border-white/30">
              View schedule
            </span>
          </div>
        </Message>
      </Window>
    </div>
  </div>
);

function Question() {
  return (
    <p>
      <span className="rounded-sm bg-blue-300 px-0.5 text-blue-900">
        @On-Call
      </span>{" "}
      who’s on call for payments?
    </p>
  );
}

function Answer() {
  return (
    <p>
      <strong className="font-semibold">Sam Rivera</strong> is on call for
      Payments.
    </p>
  );
}

function Window({
  active = false,
  branch,
  children,
  label,
}: {
  active?: boolean;
  branch?: string;
  children: ReactNode;
  label: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-background-100 px-4 py-3.5 sm:px-5 sm:py-4 dark:bg-gray-100",
        active
          ? "border-blue-700 shadow-[0_18px_50px_rgba(0,0,0,0.12)] ring-1 ring-blue-700/40 dark:shadow-[0_18px_50px_rgba(0,0,0,0.45)]"
          : "border-gray-alpha-400 pb-12 sm:pb-12",
      )}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-medium">
          <span className="mr-1 text-gray-700">#</span>
          payments
        </span>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 font-medium text-[11px]",
            active
              ? "bg-blue-700 text-white"
              : "bg-gray-alpha-200 text-gray-900",
          )}
        >
          {label}
        </span>
        {branch ? (
          <span
            className="flex items-center gap-1 font-mono text-[11px] text-gray-900"
            translate="no"
          >
            <BranchIcon />
            {branch}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function Message({
  app = false,
  avatar,
  children,
  name,
  time,
}: {
  app?: boolean;
  avatar: ReactNode;
  children: ReactNode;
  name: string;
  time: string;
}) {
  return (
    <div className="mt-3 flex gap-2.5">
      {avatar}
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium">{name}</span>
          {app ? (
            <span className="rounded bg-gray-alpha-200 px-1 text-[10px] text-gray-900">
              APP
            </span>
          ) : null}
          <span className="text-gray-900 text-xs">{time}</span>
        </p>
        <div className="mt-0.5">{children}</div>
      </div>
    </div>
  );
}

function Avatar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md font-medium text-xs",
        className,
      )}
    >
      {children}
    </span>
  );
}

function AppAvatar() {
  return (
    <Avatar className="bg-gray-1000 text-background-100">
      <svg
        aria-hidden="true"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.3"
        viewBox="0 0 16 16"
      >
        <path d="M8 2a4 4 0 0 0-4 4v2.6L2.75 11h10.5L12 8.6V6a4 4 0 0 0-4-4Z" />
        <path d="M6.5 13.25a1.6 1.6 0 0 0 3 0" />
      </svg>
    </Avatar>
  );
}

function BranchIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-3"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.3"
      viewBox="0 0 16 16"
    >
      <circle cx="4.5" cy="3.5" r="1.75" />
      <circle cx="4.5" cy="12.5" r="1.75" />
      <circle cx="11.5" cy="5.5" r="1.75" />
      <path d="M4.5 5.25v5.5M11.5 7.25c0 2.5-7 1.5-7 3.5" />
    </svg>
  );
}
