import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { jobContactInputSchema } from "@/lib/job-contact";

const updateJobContactSchema = jobContactInputSchema.extend({
  contactId: z.string().uuid("Choose a valid contact."),
});

const deleteJobContactSchema = z.object({
  contactId: z.string().uuid("Choose a valid contact."),
  jobId: z.string().uuid("Choose a valid job."),
});

export const addJobContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { jobId: string; name: string; roleLabel: string }) =>
    jobContactInputSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: job } = await supabase
      .from("jobs")
      .select("id")
      .eq("id", data.jobId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!job) throw new Error("Job not found.");

    const { data: contact, error } = await supabase
      .from("job_contacts")
      .insert({
        job_id: data.jobId,
        user_id: userId,
        name: data.name,
        role_label: data.roleLabel,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return contact;
  });

export const updateJobContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { contactId: string; jobId: string; name: string; roleLabel: string }) =>
    updateJobContactSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: contact, error } = await supabase
      .from("job_contacts")
      .update({ name: data.name, role_label: data.roleLabel })
      .eq("id", data.contactId)
      .eq("job_id", data.jobId)
      .eq("user_id", userId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!contact) throw new Error("Contact not found.");
    return contact;
  });

export const deleteJobContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { contactId: string; jobId: string }) =>
    deleteJobContactSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("job_contacts")
      .delete()
      .eq("id", data.contactId)
      .eq("job_id", data.jobId)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
