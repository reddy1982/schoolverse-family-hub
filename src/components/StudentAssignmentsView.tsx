import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileUp,
  Paperclip,
  Send,
  X,
} from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AssignmentStatus } from "@/lib/erp-services-data";
import { useErp } from "@/lib/erp-store";
import type { StudentProfile } from "@/lib/erp-types";
import { cn } from "@/lib/utils";

type FilterStatus = "All" | AssignmentStatus;

export function StudentAssignmentsView({ student }: { student: StudentProfile }) {
  const { assignments, submitAssignment } = useErp();

  const [filter, setFilter] = useState<FilterStatus>("All");
  const [activeSubmitId, setActiveSubmitId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [submitError, setSubmitError] = useState("");

  const classAssignments = assignments.filter((a) => a.className === student.className);
  const visibleAssignments =
    filter === "All" ? classAssignments : classAssignments.filter((a) => a.status === filter);

  const pendingCount = classAssignments.filter((a) => a.status === "Pending").length;
  const submittedCount = classAssignments.filter((a) => a.status === "Submitted").length;
  const gradedCount = classAssignments.filter((a) => a.status === "Graded").length;

  const handleOpenSubmit = (id: string) => {
    setActiveSubmitId((cur) => (cur === id ? null : id));
    setNoteDraft("");
    setFileName("");
    setFileUrl("");
    setSubmitError("");
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type.startsWith("image/") && file.size <= 800 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        setFileName(file.name);
        setFileUrl(typeof reader.result === "string" ? reader.result : "");
      };
      reader.readAsDataURL(file);
    } else {
      setFileName(file.name);
      setFileUrl("");
    }
  };

  const handleSubmit = (e: FormEvent, id: string, title: string) => {
    e.preventDefault();
    if (!noteDraft.trim() && !fileName) {
      setSubmitError("Attach a file or enter a short submission note.");
      return;
    }
    submitAssignment(id, {
      ...(noteDraft.trim() ? { submissionNote: noteDraft.trim() } : {}),
      ...(fileName ? { fileName } : {}),
      ...(fileUrl ? { fileUrl } : {}),
    });
    toast.success(`Assignment submitted: "${title}"`);
    setActiveSubmitId(null);
    setNoteDraft("");
    setFileName("");
    setFileUrl("");
    setSubmitError("");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-kpi-lavender text-primary">
              <ClipboardList className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold">
                Subject Assignments &amp; Projects
              </h3>
              <p className="text-xs text-muted-foreground">
                {student.className} &bull; Graded submissions separate from Daily Diary
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-primary">
            {classAssignments.length} Total
          </span>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter assignments by status"
        >
          {(
            [
              { id: "All", count: classAssignments.length },
              { id: "Pending", count: pendingCount },
              { id: "Submitted", count: submittedCount },
              { id: "Graded", count: gradedCount },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "min-h-9 rounded-full border px-3 text-xs font-bold transition",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                {tab.id} ({tab.count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {visibleAssignments.map((item) => {
          const isEditing = activeSubmitId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-border bg-surface p-4 space-y-2.5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                    {item.subject}
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-foreground">
                    {item.type}
                  </span>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                    {item.maxMarks} Marks
                  </span>
                </div>

                {item.status === "Graded" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                    <Award className="h-3 w-3" /> {item.obtainedMarks ?? item.maxMarks}/
                    {item.maxMarks}
                  </span>
                ) : item.status === "Submitted" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
                    <CheckCircle2 className="h-3 w-3" /> Submitted
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    <Clock className="h-3 w-3" /> Due {item.dueDate}
                  </span>
                )}
              </div>

              <div>
                <h4 className="font-display text-sm font-bold text-foreground">{item.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {item.instructions}
                </p>
                <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                  Assigned by {item.assignedBy}
                </p>
              </div>

              {item.status === "Pending" && (
                <div className="pt-1">
                  <Button
                    type="button"
                    size="sm"
                    variant={isEditing ? "outline" : "default"}
                    onClick={() => handleOpenSubmit(item.id)}
                    className="min-h-10 w-full rounded-xl text-xs font-bold"
                  >
                    {isEditing ? (
                      <>
                        <X className="mr-1.5 h-3.5 w-3.5" /> Cancel Submission
                      </>
                    ) : (
                      <>
                        <FileUp className="mr-1.5 h-3.5 w-3.5" /> Upload &amp; Submit Assignment
                      </>
                    )}
                  </Button>

                  {isEditing && (
                    <form
                      onSubmit={(e) => handleSubmit(e, item.id, item.title)}
                      className="mt-3 space-y-2.5 rounded-xl border border-border bg-background p-3"
                    >
                      <div className="space-y-1">
                        <Label htmlFor={`asg-note-${item.id}`} className="text-xs font-bold">
                          Submission Note / Summary
                        </Label>
                        <Input
                          id={`asg-note-${item.id}`}
                          value={noteDraft}
                          onChange={(e) => {
                            setNoteDraft(e.target.value);
                            if (submitError) setSubmitError("");
                          }}
                          placeholder="e.g. Completed all experiment sheets..."
                          className="h-10 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`asg-file-${item.id}`} className="text-xs font-bold">
                          Attach Assignment File / Photo
                        </Label>
                        <input
                          id={`asg-file-${item.id}`}
                          type="file"
                          accept=".pdf,.doc,.docx,image/*"
                          onChange={handleFileChange}
                          className="block w-full text-xs text-muted-foreground file:mr-2 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-primary"
                        />
                        {fileName && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
                            <Paperclip className="h-3 w-3" /> {fileName}
                          </span>
                        )}
                      </div>

                      {submitError && (
                        <p className="text-xs font-semibold text-destructive">{submitError}</p>
                      )}

                      <Button
                        type="submit"
                        className="min-h-10 w-full rounded-xl text-xs font-bold"
                      >
                        <Send className="mr-1.5 h-3.5 w-3.5" /> Submit to {item.assignedBy}
                      </Button>
                    </form>
                  )}
                </div>
              )}

              {(item.status === "Submitted" || item.status === "Graded") && (
                <div className="space-y-1.5 rounded-xl border border-border/70 bg-background/70 p-3 text-xs">
                  {item.submissionNote && (
                    <p className="font-medium text-foreground">Note: {item.submissionNote}</p>
                  )}
                  {item.fileName && (
                    <p className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
                      <Paperclip className="h-3 w-3" /> {item.fileName}
                    </p>
                  )}
                  {item.fileUrl && (
                    <img
                      src={item.fileUrl}
                      alt={`Submission for ${item.title}`}
                      className="mt-1 max-h-32 rounded-lg border border-border object-cover"
                    />
                  )}
                  <p className="text-[11px] text-muted-foreground">
                    Submitted on {item.submittedAt ?? "Today"}
                  </p>
                  {item.teacherRemark && (
                    <p className="rounded-lg bg-kpi-mint/60 px-2.5 py-1.5 text-xs font-medium text-foreground">
                      Teacher Remark: {item.teacherRemark}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
