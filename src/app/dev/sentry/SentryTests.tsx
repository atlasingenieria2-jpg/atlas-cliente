"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { reportServerError, throwServerError } from "./actions";

function RenderCrash(): never {
  throw new Error("Sentry test: client render error");
}

export function SentryTests() {
  const [crash, setCrash] = useState(false);
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();

  function runAction(action: () => Promise<void>, label: string) {
    startTransition(async () => {
      try {
        await action();
        setStatus(`${label}: listo`);
      } catch {
        setStatus(`${label}: la action lanzó (esperado)`);
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-4">
      {crash && <RenderCrash />}
      <Button
        variant="outline"
        onClick={() => {
          setStatus("Error de cliente lanzado");
          setTimeout(() => {
            throw new Error("Sentry test: uncaught client error");
          });
        }}
      >
        1. Error de cliente no capturado
      </Button>
      <Button variant="outline" onClick={() => setCrash(true)}>
        2. Error de render (global-error)
      </Button>
      <Button variant="outline" disabled={pending} onClick={() => runAction(throwServerError, "Action que lanza")}>
        3. Server Action que lanza
      </Button>
      <Button variant="outline" disabled={pending} onClick={() => runAction(reportServerError, "reportError")}>
        4. reportError en una Server Action
      </Button>
      <p role="status" className="type-mono text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
