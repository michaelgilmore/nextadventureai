import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2, UserRound, Users } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import type { JobContactFields } from "@/lib/job-contact";
import { addJobContact, deleteJobContact, updateJobContact } from "@/lib/job-contacts.functions";

type ContactDraft = JobContactFields & { contactId: string | null };

const emptyDraft: ContactDraft = { contactId: null, name: "", roleLabel: "" };
const roleSuggestions = ["Recruiter", "Hiring manager", "Interviewer", "Referral", "Other"];

export function JobContacts({ jobId }: { jobId: string }) {
  const [draft, setDraft] = useState<ContactDraft | null>(null);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null);
  const queryClient = useQueryClient();
  const add = useServerFn(addJobContact);
  const update = useServerFn(updateJobContact);
  const remove = useServerFn(deleteJobContact);
  const queryKey = ["job-contacts", jobId];

  const contacts = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("job_contacts")
        .select("*")
        .eq("job_id", jobId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (input: ContactDraft) => {
      const values = { jobId, name: input.name, roleLabel: input.roleLabel };
      return input.contactId
        ? update({ data: { ...values, contactId: input.contactId } })
        : add({ data: values });
    },
    onSuccess: (_result, input) => {
      setDraft(null);
      queryClient.invalidateQueries({ queryKey });
      toast.success(input.contactId ? "Person updated." : "Person added to this job.");
    },
    onError: (error: Error) => toast.error(`Couldn't save this person: ${error.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: async (contactId: string) => remove({ data: { contactId, jobId } }),
    onSuccess: () => {
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey });
      toast.success("Person removed from this job.");
    },
    onError: (error: Error) => toast.error(`Couldn't remove this person: ${error.message}`),
  });

  return (
    <section className="panel mt-6 p-6" aria-labelledby="job-contacts-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="job-contacts-heading" className="flex items-center gap-2 text-lg font-semibold">
            <Users className="size-5 text-primary" /> People
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep track of the people connected to this opportunity.
          </p>
        </div>
        {!draft && (
          <Button variant="outline" size="sm" onClick={() => setDraft({ ...emptyDraft })}>
            <Plus className="size-4" /> Add person
          </Button>
        )}
      </div>

      {draft && (
        <form
          className="mt-5 rounded-lg border border-border bg-secondary/40 p-4"
          onSubmit={(event) => {
            event.preventDefault();
            saveMutation.mutate(draft);
          }}
        >
          <h3 className="text-sm font-semibold">
            {draft.contactId ? "Edit person" : "Add person"}
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Name</Label>
              <Input
                id="contact-name"
                autoFocus
                required
                maxLength={120}
                placeholder="Jordan Lee"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-role">Role label</Label>
              <Input
                id="contact-role"
                required
                maxLength={80}
                list="contact-role-suggestions"
                placeholder="Recruiter"
                value={draft.roleLabel}
                onChange={(event) => setDraft({ ...draft, roleLabel: event.target.value })}
              />
              <datalist id="contact-role-suggestions">
                {roleSuggestions.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={saveMutation.isPending || !draft.name.trim() || !draft.roleLabel.trim()}
            >
              {saveMutation.isPending ? "Saving…" : draft.contactId ? "Save changes" : "Add person"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={saveMutation.isPending}
              onClick={() => setDraft(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {contacts.isPending && <p className="mt-4 text-sm text-muted-foreground">Loading people…</p>}
      {contacts.isError && (
        <div className="mt-4 flex items-center gap-3">
          <p className="text-sm text-destructive">Could not load people.</p>
          <Button variant="outline" size="sm" onClick={() => contacts.refetch()}>
            Retry
          </Button>
        </div>
      )}
      {contacts.data?.length === 0 && !draft && (
        <p className="mt-4 text-sm text-muted-foreground">No people added to this job yet.</p>
      )}

      {contacts.data && contacts.data.length > 0 && (
        <ul className="mt-5 divide-y divide-border border-y border-border">
          {contacts.data.map((contact) => (
            <li key={contact.id} className="flex items-center gap-3 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <UserRound className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium">{contact.name}</p>
                <Badge variant="secondary" className="mt-1">
                  {contact.role_label}
                </Badge>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={`Edit ${contact.name}`}
                  title={`Edit ${contact.name}`}
                  disabled={Boolean(draft) || deleteMutation.isPending}
                  onClick={() =>
                    setDraft({
                      contactId: contact.id,
                      name: contact.name,
                      roleLabel: contact.role_label,
                    })
                  }
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete ${contact.name}`}
                  title={`Delete ${contact.name}`}
                  disabled={Boolean(draft) || deleteMutation.isPending}
                  onClick={() => setDeleting({ id: contact.id, name: contact.name })}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this person?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove {deleting?.name} from this job. The job itself will not change.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (deleting) deleteMutation.mutate(deleting.id);
              }}
            >
              {deleteMutation.isPending ? "Removing…" : "Remove person"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
