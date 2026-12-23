import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { JOB_SOURCE_MAX_LENGTH } from "@/lib/job-source";
import { processJobLink } from "@/lib/jobs.functions";

export function AddJobSection() {
  const queryClient = useQueryClient();
  const process = useServerFn(processJobLink);

  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [jobSource, setJobSource] = useState("");
  const [needsText, setNeedsText] = useState(false);
  const [similar, setSimilar] = useState<{
    title: string | null;
    company: string | null;
    created_at: string;
  } | null>(null);
  const [blocked, setBlocked] = useState<{ name: string; description: string } | null>(null);

  const addJob = useMutation({
    mutationFn: (confirmSimilar: boolean = false) =>
      process({
        data: {
          url,
          pastedText: pastedText || undefined,
          jobSource: jobSource || undefined,
          confirmSimilar,
        },
      }),
    onSuccess: (result) => {
      if (result.status === "blocked_company") {
        setBlocked(result.company);
        return;
      }
      if (result.status === "similar") {
        setSimilar(result.existing);
        return;
      }
      if (result.status === "duplicate") {
        toast.info("You've already saved this job.");
        setUrl("");
        setPastedText("");
        setJobSource("");
        setNeedsText(false);
        return;
      }
      if (result.status === "needs_text") {
        setNeedsText(true);
        toast.warning("LinkedIn blocked the page. Paste the job description below and try again.");
        return;
      }
      toast.success(
        result.scored && result.job.match_score !== null
          ? `Job saved. Match score: ${result.job.match_score}/100.`
          : "Job saved. Add a resume to get a match score.",
      );
      setUrl("");
      setPastedText("");
      setJobSource("");
      setNeedsText(false);
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="mb-6">
      <CollapsibleTrigger asChild>
        <Button type="button" variant="outline">
          <Plus className="size-4" />
          Add a job
          <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </Button>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <section className="panel mt-4 p-6">
          <h2 className="text-2xl font-semibold">Add a job posting</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Paste the job description — duplicates are caught automatically.
          </p>

          <div className="mt-5 space-y-2">
            <Label htmlFor="pasted-job">Job description</Label>
            <Textarea
              id="pasted-job"
              rows={10}
              placeholder="Copy the full job description and paste it here."
              value={pastedText}
              onChange={(event) => setPastedText(event.target.value)}
            />
            {needsText && (
              <p className="text-sm text-amber-400">
                That link couldn't be read automatically — paste the description above.
              </p>
            )}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="job-link">Job link (optional)</Label>
              <Input
                id="job-link"
                placeholder="https://www.linkedin.com/jobs/view/4012345678/"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="job-source">Job source (optional)</Label>
              <Input
                id="job-source"
                list="job-source-suggestions"
                maxLength={JOB_SOURCE_MAX_LENGTH}
                placeholder="LinkedIn, Wellfound, company website…"
                value={jobSource}
                onChange={(event) => setJobSource(event.target.value)}
              />
              <datalist id="job-source-suggestions">
                <option value="LinkedIn" />
                <option value="Wellfound" />
                <option value="Indeed" />
                <option value="Company website" />
              </datalist>
            </div>
          </div>

          <Button
            className="mt-4 sm:w-48"
            disabled={addJob.isPending || (pastedText.trim().length < 200 && !url.trim())}
            onClick={() => addJob.mutate(false)}
          >
            <Sparkles className="size-4" />
            {addJob.isPending ? "Processing…" : "Process job"}
          </Button>
        </section>
      </CollapsibleContent>

      <AlertDialog open={Boolean(similar)} onOpenChange={(o) => !o && setSimilar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>This job may already be saved</AlertDialogTitle>
            <AlertDialogDescription>
              You already have "{similar?.title}" at {similar?.company}
              {similar?.created_at
                ? `, added on ${new Date(similar.created_at).toLocaleDateString(undefined, { dateStyle: "long" })}`
                : ""}
              . Do you want to add this job anyway?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Don't add</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setSimilar(null);
                addJob.mutate(true);
              }}
            >
              Add anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={Boolean(blocked)} onOpenChange={(o) => !o && setBlocked(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Job not added — {blocked?.name} is rated 0</AlertDialogTitle>
            <AlertDialogDescription className="whitespace-pre-wrap">
              {blocked?.description || "You marked this company as one not to consider."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setBlocked(null)}>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Collapsible>
  );
}
