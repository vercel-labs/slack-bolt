export const PreviewRoutingDiagram = () => (
  <figure className="not-prose my-6 rounded-xl border border-gray-alpha-400 bg-background-100 p-4 sm:p-5">
    <div className="grid items-center gap-3 text-sm md:grid-cols-[1fr_auto_1fr_auto_1.25fr]">
      <div className="rounded-lg border border-gray-alpha-400 bg-background-200 p-3">
        <p className="font-medium">Slack</p>
        <p className="mt-1 text-gray-900">Command, interaction, or event</p>
      </div>
      <span
        aria-hidden="true"
        className="justify-self-center rotate-90 text-gray-900 md:rotate-0"
      >
        →
      </span>
      <div className="rounded-lg border border-gray-alpha-400 bg-background-200 p-3">
        <p className="font-medium">Production proxy</p>
        <p className="mt-1 text-gray-900">
          Checks the signature and reads Global Config
        </p>
      </div>
      <span
        aria-hidden="true"
        className="justify-self-center rotate-90 text-gray-900 md:rotate-0"
      >
        →
      </span>
      <ol className="grid gap-2 font-medium">
        <li className="rounded-lg border border-gray-alpha-400 bg-background-200 p-3">
          1. User route
        </li>
        <li className="rounded-lg border border-gray-alpha-400 bg-background-200 p-3">
          2. Workspace default
        </li>
        <li className="rounded-lg border border-dashed border-gray-alpha-400 p-3">
          3. Production
        </li>
      </ol>
    </div>
    <figcaption className="mt-4 border-t border-gray-alpha-400 pt-3 text-sm text-gray-900">
      A user route takes priority over the workspace default. If neither exists,
      Production handles the request.
    </figcaption>
  </figure>
);
