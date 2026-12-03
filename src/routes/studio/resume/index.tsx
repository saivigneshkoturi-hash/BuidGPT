import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/studio/resume/")({
  component: () => <Navigate to="/studio/chat" />,
});
