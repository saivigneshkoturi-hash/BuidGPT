import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/studio/portfolio/")({
  component: () => <Navigate to="/studio/chat" />,
});
