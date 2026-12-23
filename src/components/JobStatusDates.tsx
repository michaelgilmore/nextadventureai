import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type EditableDateField = "applied_on" | "status_changed_on";

type DateUpdate = {
  field: EditableDateField;
  label: string;
  value: string | null;
};

function DateEditor({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string | null;
  disabled: boolean;
  onChange: (value: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const selectedDate = value ? new Date(`${value}T00:00:00`) : undefined;

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={label}
            disabled={disabled}
            className={cn(
              "w-44 justify-start bg-secondary text-left font-normal",
              !selectedDate && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="size-3.5" />
            {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            {...(selectedDate ? { defaultMonth: selectedDate } : {})}
            captionLayout="dropdown"
            initialFocus
            className="pointer-events-auto p-3"
            onSelect={(date) => {
              if (!date) return;
              onChange(format(date, "yyyy-MM-dd"));
              setOpen(false);
            }}
          />
          {selectedDate && (
            <div className="border-t p-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full"
                disabled={disabled}
                onClick={() => {
                  onChange(null);
                  setOpen(false);
                }}
              >
                Clear date
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function JobStatusDates({
  jobId,
  appliedOn,
  statusChangedOn,
}: {
  jobId: string;
  appliedOn: string | null;
  statusChangedOn: string | null;
}) {
  const queryClient = useQueryClient();
  const updateDate = useMutation({
    mutationFn: async ({ field, value }: DateUpdate) => {
      const update = field === "applied_on" ? { applied_on: value } : { status_changed_on: value };
      const { error } = await supabase.from("jobs").update(update).eq("id", jobId);
      if (error) throw error;
    },
    onSuccess: (_result, { label }) => {
      toast.success(`${label} updated.`);
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (error: Error, { label }) => {
      toast.error(`Couldn't save ${label.toLowerCase()}: ${error.message}`);
    },
  });

  return (
    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-border/70 pt-5">
      <DateEditor
        label="Date applied"
        value={appliedOn}
        disabled={updateDate.isPending}
        onChange={(value) =>
          updateDate.mutate({ field: "applied_on", label: "Date applied", value })
        }
      />
      <DateEditor
        label="Last status change"
        value={statusChangedOn}
        disabled={updateDate.isPending}
        onChange={(value) =>
          updateDate.mutate({
            field: "status_changed_on",
            label: "Last status change",
            value,
          })
        }
      />
    </div>
  );
}
