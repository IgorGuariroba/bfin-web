"use client";

import { Button } from "@/components/ui/button";
import { describeError } from "@/lib/errors";

interface ErrorFallbackProps {
  title?: string;
  error: unknown;
  reset?: () => void;
}

export function ErrorFallback({ title = "Algo deu errado", error, reset }: ErrorFallbackProps) {
  const message = describeError(error);
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-6"
    >
      <h2 className="text-base font-semibold text-destructive">{title}</h2>
      <p className="text-sm text-muted-foreground">{message}</p>
      {reset ? (
        <Button type="button" variant="outline" size="sm" onClick={reset}>
          Tentar novamente
        </Button>
      ) : null}
    </div>
  );
}
