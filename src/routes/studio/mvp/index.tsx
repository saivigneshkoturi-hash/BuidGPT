import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/studio/mvp/")({
  component: () => <Navigate to="/studio/chat" />,
});
