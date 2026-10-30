import { createFileRoute, redirect } from "@tanstack/react-router";

// The Team Portal's notifications live in the dashboard's Notifications tab;
// this short URL forwards there so links like "/portal/notifications" work.
export const Route = createFileRoute("/portal/notifications")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard", search: { tab: "notifications" }, replace: true });
  },
});
