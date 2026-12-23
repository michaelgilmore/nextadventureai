import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowRight, Compass } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NextAdventureAI — Organize your job search with AI match scores" },
      {
        name: "description",
        content:
          "Save job postings, keep every detail organized and see an AI match score against your resume.",
      },
      { property: "og:title", content: "NextAdventureAI — Organize your job search" },
      {
        property: "og:description",
        content:
          "Save job postings once, keep every detail in one place and see an AI match score against your resume.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { user, loading } = useAuth();

  if (loading) return <AppShell>Loading…</AppShell>;
  if (user) return <Navigate to="/jobs" replace />;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/60"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/40"
      />
      <div className="relative flex flex-col items-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
          <Compass className="size-7" />
        </span>
        <h1 className="text-gradient mt-8 font-display text-5xl font-bold tracking-tight sm:text-6xl">
          NextAdventureAI
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground sm:text-xl">
          Don't just find a job; search for an adventure.
        </p>
        <Button asChild size="lg" className="mt-10 px-10 text-base">
          <Link to="/auth">
            Let's Go!
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
