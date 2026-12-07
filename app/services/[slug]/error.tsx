"use client";

import { RouteError } from "@/components/route-error";

export default function ServiceDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      error={error}
      reset={reset}
      title="This service could not be loaded."
    />
  );
}
