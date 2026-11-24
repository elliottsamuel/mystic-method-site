import { createFileRoute, redirect } from "@tanstack/react-router";

/** The live invitation now lives on the homepage; keep shared /live links working. */
export const Route = createFileRoute("/live")({
  validateSearch: (search: Record<string, unknown>) => search,
  beforeLoad: ({ search }) => { throw redirect({ to: "/", search: search["v"] === "founder" ? { v: "founder" } : {}, replace: true, statusCode: 301 }); },
});
