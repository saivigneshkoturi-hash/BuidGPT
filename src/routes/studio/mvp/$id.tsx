import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/studio/mvp/$id")({
  component: () => <Navigate to="/studio/chat" />,
});
