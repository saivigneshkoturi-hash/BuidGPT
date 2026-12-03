import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/studio/portfolio/$id")({
  component: () => <Navigate to="/studio/chat" />,
});
