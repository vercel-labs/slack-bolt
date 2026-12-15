import DynamicLink from "fumadocs-core/dynamic-link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Previews = () => (
  <div className="grid gap-10 py-12 sm:gap-12 sm:py-16">
    <div className="grid max-w-3xl gap-3 text-balance">
      <h2 className="text-heading-20 text-balance sm:text-heading-24 md:text-heading-32 lg:text-heading-40">
        Test changes in Slack
      </h2>
      <p className="text-copy-18 text-gray-900">
        Use a proxy to send your Slack requests to a Preview Deployment while
        your teammates stay on Production.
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
          <DeploymentWindow />
        </div>
        <div className="relative z-10 -mt-16 ml-[18%] w-[82%] sm:ml-[32%] sm:w-[68%] lg:ml-[40%] lg:w-[60%]">
          <DeploymentWindow preview />
        </div>
      </div>
    </div>
    <div className="grid gap-x-8 gap-y-3 md:grid-cols-3 lg:gap-x-10">
      <PreviewPoint
        body="Push a feature branch and copy the preview hostname."
        title="Create a preview."
      >
        <CommentCard />
      </PreviewPoint>
      <PreviewPoint
        body="Add a user or workspace ID to Global Config."
        title="Choose who tests it."
      >
        <AudienceCard />
      </PreviewPoint>
      <PreviewPoint
        body="The proxy forwards matching requests from Production."
        title="Keep your Slack URLs."
      >
        <InstallCard />
      </PreviewPoint>
    </div>
    <DynamicLink
      className="w-fit font-medium text-gray-1000 text-sm underline-offset-4 hover:underline"
      href="/docs/preview-deployments"
      prefetch={true}
    >
      Set up preview routing →
    </DynamicLink>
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
              <td className="px-3 py-2.5 font-mono text-gray-1000">my-bot</td>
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
        https://my-bot.vercel.app/api/slack/events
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

function DeploymentWindow({ preview = false }: { preview?: boolean }) {
  const environment = preview ? "preview" : "production";
  const hash = preview ? "a1b2c3d4e" : "p0r0o0d0a";

  return (
    <Window active={preview}>
      <div className="flex items-center gap-2 text-[13px]">
        <ChannelName />
        <Pill active={preview}>{preview ? "Preview" : "Production"}</Pill>
      </div>
      <Message
        avatar={<span className="size-7 rounded-full bg-[#6b6b6b]" />}
        name="You"
        time="11:04 AM"
      >
        <span className="text-[#8cbeff]">/bolt-preview</span>
      </Message>
      <BotMessage time={preview ? "11:05 AM" : "11:04 AM"}>
        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-white/85">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <p>
              <strong>{environment}</strong> · my-bot-{hash}-my-team.vercel.app
            </p>
            <p>Workspace ID: T123</p>
            <p>User ID: U123</p>
            <p>Last checked: {preview ? "11:05:12" : "11:04:32"} AM</p>
          </div>
          <span className="rounded border border-white/30 px-3 py-1 font-medium">
            Check again
          </span>
        </div>
      </BotMessage>
      <Composer />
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
          <span className="text-white/65 text-xs">{time}</span>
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
          <span className="font-medium">Bolt Previews</span>
          <span className="rounded bg-white/10 px-1 text-[10px] text-white/70">
            APP
          </span>
          <span className="text-white/65 text-xs">{time}</span>
        </p>
        <div className="mt-1.5">{children}</div>
      </div>
    </div>
  );
}

function Composer() {
  return (
    <div className="mt-4 flex items-center justify-between rounded-md bg-white/[0.06] px-3 py-2 text-[13px] text-white/60">
      <span>Message #launch</span>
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
