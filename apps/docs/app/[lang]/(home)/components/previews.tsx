import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const PREVIEW_EXAMPLE =
  "https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs-preview-deployments";

const shipped = [
  ["Onboarding fix", "#482"],
  ["New billing page", "#479"],
  ["Faster docs search", "#475"],
] as const;

export const Previews = () => (
  <div className="grid gap-10 py-12 sm:gap-12 sm:py-16">
    <div className="grid max-w-3xl gap-3 text-balance">
      <h2 className="text-heading-20 text-balance sm:text-heading-24 md:text-heading-32 lg:text-heading-40">
        Preview Deployments with Slack Apps
      </h2>
      <p className="text-copy-18 text-gray-900">
        Every push gets a Preview Deployment. Now that includes Slack apps.
      </p>
    </div>
    <div
      className="overflow-hidden rounded-2xl border border-white/10 px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
      style={{
        backgroundColor: "#050505",
        backgroundImage:
          "radial-gradient(circle, rgba(255,255,255,0.14) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    >
      <div className="relative mx-auto max-w-[1080px]">
        <div className="relative z-0 w-full sm:w-[72%] lg:w-[58%]">
          <ProductionWindow />
        </div>
        <div className="relative z-10 -mt-16 ml-[18%] w-[82%] sm:ml-[32%] sm:w-[68%] lg:ml-[40%] lg:w-[60%]">
          <PreviewWindow />
        </div>
      </div>
    </div>
    <div className="grid gap-x-8 gap-y-3 md:grid-cols-3 lg:gap-x-10">
      <PreviewPoint
        body="Every pull request gets its own deployment, ready to test as soon as it builds."
        title="Push to preview."
      >
        <CommentCard />
      </PreviewPoint>
      <PreviewPoint
        body="Send one teammate or a whole workspace to the preview. Everyone else stays on Production."
        title="Choose who sees it."
      >
        <AudienceCard />
      </PreviewPoint>
      <PreviewPoint
        body="Slack keeps the same URL for all events. Vercel routes to the right deployment."
        title="No Manifest Updates."
      >
        <InstallCard />
      </PreviewPoint>
    </div>
    <a
      className="w-fit font-medium text-gray-1000 text-sm underline-offset-4 hover:underline"
      href={PREVIEW_EXAMPLE}
      rel="noreferrer"
      target="_blank"
    >
      Explore the preview example →
    </a>
  </div>
);

function PreviewPoint({
  body,
  children,
  title,
}: {
  body: string;
  children: ReactNode;
  title: string;
}) {
  return (
    <div className="grid grid-rows-[auto_auto] gap-3 md:row-span-2 md:grid-rows-subgrid">
      <div className="h-full rounded-xl border border-gray-alpha-400 p-3">
        {children}
      </div>
      <p className="text-sm leading-6">
        <span className="font-medium text-gray-1000">{title}</span>{" "}
        <span className="text-gray-900">{body}</span>
      </p>
    </div>
  );
}

function CommentCard() {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-xs">
        <span className="font-medium text-gray-1000">vercel</span>
        <span className="rounded border border-gray-alpha-400 px-1 py-px text-[10px] text-gray-900">
          bot
        </span>
        <span className="text-gray-700">commented just now</span>
      </div>
      <div className="mt-3 overflow-hidden rounded-md border border-gray-alpha-400">
        <table className="w-full table-fixed border-collapse text-left text-xs">
          <thead>
            <tr className="text-gray-900">
              <th className="w-1/3 border-gray-alpha-400 border-b px-3 py-2 font-normal">
                Name
              </th>
              <th className="w-1/3 border-gray-alpha-400 border-b px-3 py-2 font-normal">
                Status
              </th>
              <th className="w-1/3 border-gray-alpha-400 border-b px-3 py-2 font-normal">
                Preview
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-3 py-2.5 font-mono text-gray-1000">shipbot</td>
              <td className="px-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-gray-1000">
                  <span className="size-1.5 rounded-full bg-[#3dd68c]" />
                  Ready
                </span>
              </td>
              <td className="px-3 py-2.5 text-[#4c9dff]">Visit Preview</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AudienceCard() {
  return (
    <div className="grid gap-3">
      <AudienceRow
        icon={
          <span className="size-4 rounded-full bg-[radial-gradient(circle_at_30%_30%,#7ec8ff,#1d4ed8)]" />
        }
        label="You"
        preview
      />
      <AudienceRow
        icon={
          <span className="flex size-4 items-center justify-center rounded-sm bg-gray-1000 font-medium text-[10px] text-background-100">
            D
          </span>
        }
        label="Design workspace"
        preview
      />
      <AudienceRow
        icon={<PeopleIcon />}
        label="Everyone else"
      />
    </div>
  );
}

function AudienceRow({
  icon,
  label,
  preview = false,
}: {
  icon: ReactNode;
  label: string;
  preview?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="flex min-w-0 items-center gap-2 text-gray-1000">
        <span className="flex size-4 shrink-0 items-center justify-center">
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </span>
      <span
        className={cn(
          "inline-flex w-[5.75rem] shrink-0 justify-center rounded-full px-2 py-0.5 font-medium text-[11px]",
          preview
            ? "bg-[#2f6bff] text-white"
            : "bg-gray-alpha-300 text-gray-1000",
        )}
      >
        {preview ? "Preview" : "Production"}
      </span>
    </div>
  );
}

function InstallCard() {
  return (
    <div>
      <p className="font-medium text-gray-1000 text-sm">Event Subscriptions</p>
      <div className="mt-3 flex items-center justify-between gap-3 text-xs">
        <span className="text-gray-900">Request URL</span>
        <span className="flex items-center gap-1 text-[#3dd68c]">
          <VerifiedIcon />
          Verified
        </span>
      </div>
      <p className="mt-2 rounded-md border border-gray-alpha-400 bg-background-200 px-2.5 py-2 font-mono text-[12px] text-gray-1000 leading-5 [overflow-wrap:anywhere]">
        shipbot.vercel.app/api/slack/events
      </p>
    </div>
  );
}

function VerifiedIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M5.2 8.2 7.1 10l3.7-4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function ProductionWindow() {
  return (
    <Window>
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        <ChannelName />
        <Pill>Production</Pill>
        <span className="flex items-center gap-1 text-white/55">
          <PeopleIcon />
          Everyone else
        </span>
      </div>
      <Message
        avatar={<span className="size-7 rounded-full bg-[#6b6b6b]" />}
        name="Sam"
        time="11:04 AM"
      >
        <Mention />
      </Message>
      <BotMessage time="11:04 AM">
        <p className="text-[13px] text-white/85 leading-5">
          Shipped today: onboarding fix (#482), new billing page (#479), faster
          docs search (#475).
        </p>
      </BotMessage>
      <Composer />
    </Window>
  );
}

function PreviewWindow() {
  return (
    <Window active>
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span className="flex items-center gap-2">
          <ChannelName />
          <Pill active>Preview</Pill>
        </span>
        <span className="flex items-center gap-1.5 font-medium">
          <span className="size-4 rounded-full bg-[radial-gradient(circle_at_30%_30%,#7ec8ff,#1d4ed8)]" />
          You
        </span>
      </div>
      <Message
        avatar={
          <span className="size-7 rounded-full bg-[radial-gradient(circle_at_30%_30%,#7ec8ff,#1d4ed8)]" />
        }
        name="You"
        time="11:05 AM"
      >
        <Mention />
      </Message>
      <BotMessage time="11:05 AM">
        <div className="overflow-hidden rounded-lg border border-white/10">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="flex items-center gap-2 font-medium text-[13px]">
              <CheckIcon />
              Shipped Today
            </span>
            <span className="text-[13px] text-white/45">3</span>
          </div>
          {shipped.map(([label, id]) => (
            <div
              className="flex items-center justify-between gap-3 border-white/10 border-t px-3 py-2 text-[13px]"
              key={id}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="size-1.5 shrink-0 rounded-full bg-[#2dd4bf]" />
                <span className="truncate">{label}</span>
              </span>
              <span className="shrink-0 text-white/40">{id}</span>
            </div>
          ))}
          <div className="flex gap-2 border-white/10 border-t px-3 py-2.5">
            <span className="rounded-md bg-white px-2.5 py-1 font-medium text-[#111] text-xs">
              View Changelog
            </span>
            <span className="rounded-md bg-white/10 px-2.5 py-1 text-white text-xs">
              Share
            </span>
          </div>
        </div>
      </BotMessage>
      <Composer send />
    </Window>
  );
}

function Window({
  active = false,
  children,
}: {
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-[#141414] px-4 py-3.5 text-white sm:px-5 sm:py-4",
        active
          ? "border-[#2f6bff] shadow-[0_0_0_1px_rgba(47,107,255,0.4),0_18px_50px_rgba(0,0,0,0.45)]"
          : "border-white/10",
      )}
    >
      {children}
    </div>
  );
}

function ChannelName() {
  return (
    <span className="font-medium">
      <span className="mr-1 text-white/45">#</span>
      launch
    </span>
  );
}

function Pill({
  active = false,
  children,
}: {
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 font-medium text-[11px]",
        active ? "bg-[#2f6bff] text-white" : "bg-white/10 text-white/80",
      )}
    >
      {children}
    </span>
  );
}

function Mention() {
  return (
    <p className="text-[13px]">
      <span className="text-[#4c9dff]">@Shipbot</span> what shipped today?
    </p>
  );
}

function Message({
  avatar,
  children,
  name,
  time,
}: {
  avatar: ReactNode;
  children: ReactNode;
  name: string;
  time: string;
}) {
  return (
    <div className="mt-3.5 flex gap-2">
      <span className="mt-0.5 shrink-0">{avatar}</span>
      <div>
        <p className="text-[13px]">
          <span className="font-medium">{name}</span>{" "}
          <span className="text-white/40 text-xs">{time}</span>
        </p>
        {children}
      </div>
    </div>
  );
}

function BotMessage({
  children,
  time,
}: {
  children: ReactNode;
  time: string;
}) {
  return (
    <div className="mt-3 flex gap-2">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-[#f4f4f4] text-[#111]">
        <BotIcon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[13px]">
          <span className="font-medium">Shipbot</span>
          <span className="rounded bg-white/10 px-1 text-[10px] text-white/70">
            APP
          </span>
          <span className="text-white/40 text-xs">{time}</span>
        </p>
        <div className="mt-1.5">{children}</div>
      </div>
    </div>
  );
}

function Composer({ send = false }: { send?: boolean }) {
  return (
    <div className="mt-4 flex items-center justify-between rounded-md bg-white/[0.06] px-3 py-2 text-[13px] text-white/35">
      <span>Message #launch</span>
      {send ? <SendIcon /> : null}
    </div>
  );
}

function PeopleIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 16 16">
      <circle cx="8" cy="5.5" r="2" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M3.5 12.5c.6-2 2.2-3 4.5-3s3.9 1 4.5 3"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.3"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5 text-[#3dd68c]" fill="none" viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M5.2 8.2 7.1 10l3.7-4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function BotIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 16 16">
      <path
        d="M8 2.5 13 5.2v5.6L8 13.5 3 10.8V5.2L8 2.5Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.3"
      />
      <path d="M8 8V13.5M8 8 3 5.2M8 8l5-2.8" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 16 16">
      <path
        d="M3 8h10M9.5 4.5 13 8l-3.5 3.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}
