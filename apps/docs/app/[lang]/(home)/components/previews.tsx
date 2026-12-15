import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Previews = () => (
  <div
    aria-label="You and a teammate click Check again in Slack. Your preview handles your click. Production handles your teammate’s."
    role="img"
    className="overflow-hidden rounded-2xl border border-white/10 bg-[#050505] p-4 sm:p-8"
    style={{
      backgroundImage:
        "radial-gradient(circle, rgba(255,255,255,0.14) 1px, transparent 1px)",
      backgroundSize: "18px 18px",
    }}
  >
    <div className="w-[94%] sm:w-[84%]">
      <DeploymentWindow />
    </div>
    <div className="relative -mt-8 ml-auto w-[94%] sm:w-[84%]">
      <DeploymentWindow preview />
    </div>
  </div>
);

function DeploymentWindow({ preview = false }: { preview?: boolean }) {
  const environment = preview ? "preview" : "production";
  const hash = preview ? "a1b2c3d4e" : "p0r0o0d0a";

  return (
    <Window active={preview}>
      <div className="flex items-center gap-2 text-[13px]">
        <ChannelName />
        <Pill active={preview}>{preview ? "Preview" : "Production"}</Pill>
      </div>
      <p className="mt-3 text-[13px]">
        <span className="font-medium">{preview ? "You" : "Your teammate"}</span>{" "}
        <span className="text-white/70">clicked “Check again”</span>
      </p>
      <BotMessage time="11:05 AM">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-white/85">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <p>
              <strong>{environment}</strong> · my-bot-{hash}-my-team.vercel.app
            </p>
            <p>Workspace ID: T123</p>
            <p>User ID: {preview ? "U123" : "U456"}</p>
            <p>Last checked: 11:05:12 AM</p>
          </div>
          <span className="rounded border border-white/30 px-3 py-1 font-medium">
            Check again
          </span>
        </div>
      </BotMessage>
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
          : "border-white/10 pb-12 sm:pb-12",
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

function BotMessage({ children, time }: { children: ReactNode; time: string }) {
  return (
    <div className="mt-3 flex gap-2">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-[#f4f4f4] text-[#111]">
        <BotIcon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-1.5 text-[13px]">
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

function BotIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-3.5"
      fill="none"
      viewBox="0 0 16 16"
    >
      <path
        d="M8 2.5 13 5.2v5.6L8 13.5 3 10.8V5.2L8 2.5Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.3"
      />
      <path
        d="M8 8V13.5M8 8 3 5.2M8 8l5-2.8"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}
