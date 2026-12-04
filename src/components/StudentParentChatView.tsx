import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { MessageSquare, Send, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useErp } from "@/lib/erp-store";
import type { StudentProfile } from "@/lib/erp-types";
import { cn } from "@/lib/utils";

/** Direct Parent-Teacher messaging view inside the Student & Parent Portal. */
export function StudentParentChatView({ student }: { student: StudentProfile }) {
  const { messages, staff, sendParentChatMessage } = useErp();
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  const classTeacher = useMemo(
    () =>
      staff.find(
        (m) =>
          m.category === "Teaching" && m.isClassTeacher && m.classTeacherOf === student.className,
      ) ?? staff.find((m) => m.category === "Teaching"),
    [staff, student.className],
  );

  const activeThread = useMemo(
    () =>
      messages.find(
        (m) =>
          m.studentId === student.id ||
          (m.studentName === student.name && m.className === student.className),
      ) ?? null,
    [messages, student.className, student.id, student.name],
  );

  const threadMessages = useMemo(() => activeThread?.messages ?? [], [activeThread]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [threadMessages.length]);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    sendParentChatMessage(student.id, text);
    setDraft("");
    toast.success(`Message sent to ${classTeacher?.name ?? "class teacher"}`);
  };

  return (
    <div className="min-w-0 space-y-4">
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-kpi-mint text-status-present">
              <MessageSquare className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-bold">
                Parent–Teacher Chat ({student.name})
              </h3>
              <p className="truncate text-xs text-muted-foreground">
                {student.className} &bull; {classTeacher?.name ?? "Class Teacher"} (
                {classTeacher?.subject ?? "Faculty"})
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-kpi-sky px-2.5 py-1 text-[11px] font-bold text-primary">
            <UserCheck className="h-3 w-3" />
            {threadMessages.length} {threadMessages.length === 1 ? "Message" : "Messages"}
          </span>
        </div>

        <div
          ref={listRef}
          className="max-h-72 min-h-40 space-y-2 overflow-y-auto rounded-xl bg-secondary/35 p-3"
          aria-label="Parent chat conversation"
        >
          {threadMessages.length === 0 ? (
            <div className="flex min-h-32 flex-col items-center justify-center px-3 text-center text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">No messages yet</p>
              <p className="mt-1">
                Start a direct conversation with {classTeacher?.name ?? "your class teacher"} for{" "}
                {student.name} ({student.className}).
              </p>
            </div>
          ) : (
            threadMessages.map((msg) => {
              const isParent = msg.sender === "parent";
              return (
                <div
                  key={msg.id}
                  className={cn("flex", isParent ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-2xs",
                      isParent
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-surface text-foreground",
                    )}
                  >
                    <p className="break-words leading-snug">{msg.text}</p>
                    <p
                      className={cn(
                        "mt-1 text-[10px]",
                        isParent ? "text-primary-foreground/75" : "text-muted-foreground",
                      )}
                    >
                      {isParent ? student.parentName.split("(")[0]?.trim() || "Parent" : "Faculty"}{" "}
                      &bull; {msg.time}
                      {msg.edited ? " (edited)" : ""}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 pt-1">
          <Input
            aria-label="Message class teacher"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Write a message about ${student.name.split(" ")[0]}...`}
            className="h-10 min-w-0 flex-1 text-sm"
          />
          <Button type="submit" disabled={!draft.trim()} className="h-10 shrink-0 rounded-xl px-4">
            <Send className="mr-1.5 h-3.5 w-3.5" />
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}
