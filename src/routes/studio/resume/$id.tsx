import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/studio/resume/$id")({
  component: () => <Navigate to="/studio/chat" />,
});
