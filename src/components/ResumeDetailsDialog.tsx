import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Download, Pencil, Save, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Database } from "@/integrations/supabase/types";
import { resumeImportWarnings } from "@/lib/resume-checks";
import { setPrimaryResume, updateResume } from "@/lib/resumes.functions";

type Resume = Database["public"]["Tables"]["resumes"]["Row"];

export function ResumeDetailsDialog({
  resume,
  onClose,
  imported = false,
}: {
  resume: Resume;
  onClose: () => void;
  imported?: boolean;
}) {
  const [editing, setEditing] = useState(imported);
  const [title, setTitle] = useState(resume.title);
  const [text, setText] = useState(resume.content_text);
  const [confirmClose, setConfirmClose] = useState(false);
  const queryClient = useQueryClient();
  const update = useServerFn(updateResume);
  const makePrimary = useServerFn(setPrimaryResume);
  const dirty = title !== resume.title || text !== resume.content_text;
  const warnings = resumeImportWarnings(editing ? text : resume.content_text);
  const save = useMutation({
    mutationFn: () => update({ data: { resumeId: resume.id, title, text } }),
    onSuccess: (updated) => {
      queryClient.setQueryData<Resume[]>(["resumes", resume.user_id], (rows) =>
        rows?.map((row) => (row.id === updated.id ? updated : row)),
      );
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      setTitle(updated.title);
      setText(updated.content_text);
      setEditing(false);
      toast.success("Resume changes saved. Re-score saved jobs to update their match scores.");
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const primary = useMutation({
    mutationFn: () => makePrimary({ data: { resumeId: resume.id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      toast.success("Primary resume updated.");
    },
    onError: (error: Error) => toast.error(error.message),
  });
  function cancel() {
    setTitle(resume.title);
    setText(resume.content_text);
    setEditing(false);
    setConfirmClose(false);
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (open || save.isPending) return;
        if (dirty) setConfirmClose(true);
        else onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{imported && editing ? "Review imported resume" : resume.title}</DialogTitle>
          <DialogDescription>
            {resume.is_primary ? "Primary" : "Backup"} · added{" "}
            {new Date(resume.created_at).toLocaleDateString()}
            {resume.file_name ? ` · ${resume.file_name}` : ""} ·{" "}
            {(editing ? text : resume.content_text).length} characters
          </DialogDescription>
        </DialogHeader>
        {warnings.length > 0 && (
          <div
            role="status"
            className="border-l-2 border-primary pl-3 text-sm text-muted-foreground"
          >
            {warnings.map((warning) => (
              <p key={warning}>{warning}</p>
            ))}
          </div>
        )}
        {editing ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="resume-edit-name">Resume name</Label>
              <Input
                id="resume-edit-name"
                value={title}
                disabled={save.isPending}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="resume-edit-text">Resume text</Label>
              <Textarea
                id="resume-edit-text"
                className="h-[45vh] min-h-48 resize-y font-sans text-sm leading-relaxed"
                value={text}
                disabled={save.isPending}
                onChange={(event) => setText(event.target.value)}
              />
            </div>
          </>
        ) : (
          <div className="max-h-[55vh] overflow-y-auto rounded-lg border border-border/60 bg-background/60 p-4">
            <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed">
              {resume.content_text}
            </pre>
          </div>
        )}
        {confirmClose ? (
          <div role="alert" className="space-y-3 border-t border-border pt-3">
            <p className="text-sm">Discard your unsaved changes?</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setConfirmClose(false)}>
                Keep editing
              </Button>
              <Button variant="destructive" onClick={onClose}>
                Discard changes
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {editing ? (
              <>
                <Button
                  disabled={save.isPending || !title.trim() || text.trim().length < 200}
                  onClick={() => save.mutate()}
                >
                  <Save className="size-4" />
                  {save.isPending ? "Saving…" : "Save changes"}
                </Button>
                <Button variant="outline" disabled={save.isPending} onClick={cancel}>
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button size="sm" onClick={() => setEditing(true)}>
                  <Pencil className="size-4" />
                  Edit resume
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(resume.content_text);
                      toast.success("Resume text copied.");
                    } catch {
                      toast.error("Couldn't copy the resume text.");
                    }
                  }}
                >
                  <Copy className="size-4" />
                  Copy text
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const safe =
                      resume.title.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "resume";
                    const url = URL.createObjectURL(
                      new Blob([resume.content_text], { type: "text/plain" }),
                    );
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${safe}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download className="size-4" />
                  Download .txt
                </Button>
                {!resume.is_primary && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={primary.isPending}
                    onClick={() => primary.mutate()}
                  >
                    <Star className="size-4" />
                    Make primary
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
