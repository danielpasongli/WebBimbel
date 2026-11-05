"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/cn";

export type ActionState = { error?: string; ok?: string } | undefined;
type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

export function ActionForm({ action, children, className, resetOnOk }: { action: Action; children: React.ReactNode; className?: string; resetOnOk?: boolean }) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className={cn("space-y-4", className)} key={resetOnOk && state?.ok ? state.ok + Date.now() : undefined}>
      {state?.error && <p role="alert" className="rounded-xl border border-red-200 bg-white px-3 py-2 text-sm text-red-800">{state.error}</p>}
      {state?.ok && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 bg-white px-3 py-2 text-sm text-slate-900">{state.ok}</p>}
      {children}
    </form>
  );
}

export function SubmitButton({ children, className = "btn-primary", confirm }: { children: React.ReactNode; className?: string; confirm?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending ? "Memproses…" : children}
    </button>
  );
}
