import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download, Wand2 } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { tailorResume } from "@/lib/documents.functions";
import { saveResume } from "@/lib/resumes.functions";

export const Route = createFileRoute("/tailor")({
  validateSearch: (search: Record<string, unknown>): { jobId?: string } =>
    typeof search["jobId"] === "string" ? { jobId: search["jobId"] } : {},
  head: () => ({
    meta: [
      { title: "Tailor a resume — NextAdventureAI" },
      { name: "description", content: "Tailor a saved or newly uploaded resume to any job description and download it as an editable document." },
      { property: "og:title", content: "Tailor a resume — NextAdventureAI" },
      { property: "og:description", content: "Paste a job description and get a resume rewritten for it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TailorRoute,
});

const UPLOAD = "__upload__";

function TailorRoute() {
  const { jobId } = Route.useSearch();
  return <TailorPage key={jobId ?? "manual"} initialJobId={jobId ?? ""} />;
}

function TailorPage({ initialJobId }: { initialJobId: string }) {
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();
  const upload = useServerFn(saveResume);
  const tailor = useServerFn(tailorResume);
  const [choice, setChoice] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [editedDescription, setDescription] = useState<string | null>(null);
  const [editedFileName, setFileName] = useState<string | null>(null);
  const [result, setResult] = useState<{ text: string; blob: Blob } | null>(null);
  const [text, setText] = useState("");
  const [extraInfo, setExtraInfo] = useState("");

  const resumes = useQuery({
    queryKey: ["resumes", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .select("id, title, is_primary, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const jobs = useQuery({
    queryKey: ["tailor-jobs", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("jobs")
        .select("id, title, company, description")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [jobId, setJobId] = useState(initialJobId);
  const selectedJob = jobs.data?.find((job) => job.id === jobId);
  const description = editedDescription ?? selectedJob?.description ?? "";
  const fileName = editedFileName ?? (selectedJob
    ? `Michael-Gilmore-${[selectedJob.company ?? "Company", selectedJob.title ?? "Position"]
      .map((v) => v.trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "") || "Unknown")
      .join("-")}-Resume`
    : "tailored-resume");
  const pickJob = (id: string) => {
    setJobId(id);
    setDescription(null);
    setFileName(null);
  };
  const selected = choice || resumes.data?.find((r) => r.is_primary)?.id || resumes.data?.[0]?.id || UPLOAD;

  const mutation = useMutation({
    mutationFn: async () => {
      let resumeId = selected;
      if (selected === UPLOAD) {
        if (!file) throw new Error("Choose a resume file to upload.");
        const bytes = new Uint8Array(await file.arrayBuffer());
        let binary = "";
        for (const b of bytes) binary += String.fromCharCode(b);
        const saved = await upload({
          data: { title: file.name, fileName: file.name, mimeType: file.type, base64: btoa(binary), makePrimary: (resumes.data?.length ?? 0) === 0 },
        });
        resumeId = saved.id;
        setChoice(saved.id);
        queryClient.invalidateQueries({ queryKey: ["resumes"] });
      }
      return tailor({ data: { resumeId, jobDescription: description, extraInfo } });
    },
    onMutate: () => setResult(null),
    onSuccess: (res) => {
      const bytes = Uint8Array.from(atob(res.docxBase64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
      setResult({ text: res.text, blob });
      setText(res.text);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const download = async () => {
    if (!result) return;
    let blob = result.blob;
    if (text !== result.text) {
      const [{ Packer }, { buildApplicationDocument }] = await Promise.all([import("docx"), import("@/lib/application-docx")]);
      try {
        blob = await Packer.toBlob(buildApplicationDocument(text, "resume"));
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not build the document.");
        return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName.trim().replace(/[^\w.-]+/g, "-") || "tailored-resume"}.docx`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (loading) return <AppShell>Loading…</AppShell>;
  if (!user) {
    return (
      <AppShell>
        <div className="panel p-8 text-center text-muted-foreground">
          Sign in to tailor a resume.
          <div className="mt-4"><Button asChild><Link to="/auth">Sign in</Link></Button></div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Tailor a resume</h1>
          <p className="text-muted-foreground">Pick a resume, paste a job description, and get a version rewritten for that job (two pages max).</p>
        </div>
        <div className="panel space-y-4 p-6">
          <div className="space-y-1">
            <Label htmlFor="resume-choice">Resume</Label>
            <select
              id="resume-choice"
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={selected}
              onChange={(e) => setChoice(e.target.value)}
            >
              {(resumes.data ?? []).map((r) => (
                <option key={r.id} value={r.id}>{r.title}{r.is_primary ? " (primary)" : ""}</option>
              ))}
              <option value={UPLOAD}>Upload a new resume…</option>
            </select>
          </div>
          {selected === UPLOAD && (
            <div className="space-y-1">
              <Label htmlFor="resume-file">Resume file (PDF, DOCX or text)</Label>
              <Input id="resume-file" type="file" accept=".pdf,.docx,.txt,.md" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <p className="text-xs text-muted-foreground">It will be saved to your resumes (not as primary).</p>
            </div>
          )}
          <div className="space-y-1">
            <Label htmlFor="saved-job">Saved job (optional)</Label>
            <select
              id="saved-job"
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={jobId}
              onChange={(e) => pickJob(e.target.value)}
            >
              <option value="">Paste a description instead…</option>
              {(jobs.data ?? []).map((j) => (
                <option key={j.id} value={j.id}>{j.company ?? "Unknown company"} — {j.title ?? "Untitled"}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="job-desc">Job description</Label>
            <Textarea id="job-desc" rows={10} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Paste the full job description here." />
          </div>
          <div className="space-y-1">
            <Label htmlFor="tailor-extra-info">Additional information (optional)</Label>
            <Textarea id="tailor-extra-info" rows={4} maxLength={4000} value={extraInfo} onChange={(e) => setExtraInfo(e.target.value)} placeholder="Relevant experience, accomplishments, or preferences" />
          </div>
          <Button disabled={mutation.isPending} onClick={() => mutation.mutate()}>
            <Wand2 className="size-4" /> {mutation.isPending ? "Tailoring and checking page length…" : result ? "Tailor again" : "Tailor resume"}
          </Button>
        </div>
        {result && (
          <div className="panel space-y-3 p-6">
            <Textarea rows={20} value={text} onChange={(e) => setText(e.target.value)} />
            <div className="flex flex-wrap items-center gap-2">
              <Input className="w-64" value={fileName} onChange={(e) => setFileName(e.target.value)} aria-label="File name" />
              <Button size="sm" variant="secondary" onClick={download}><Download className="size-3" /> Download DOCX</Button>
              <Button size="sm" variant="secondary" onClick={() => { navigator.clipboard.writeText(text); toast.success("Copied."); }}>
                <Copy className="size-3" /> Copy
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
