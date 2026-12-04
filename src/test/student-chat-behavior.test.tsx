import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FacultyBehaviorView } from "@/components/FacultyBehaviorView";
import { FacultyMessagesView } from "@/components/FacultyMessagesView";
import { StudentBehaviorView } from "@/components/StudentBehaviorView";
import { StudentDashboardCards } from "@/components/StudentDashboardCards";
import { StudentMoreServices } from "@/components/StudentMoreServices";
import { StudentParentChatView } from "@/components/StudentParentChatView";
import { INITIAL_QUIZZES } from "@/lib/erp-services-data";
import { INITIAL_STUDENTS } from "@/lib/erp-seed";
import { ErpProvider, useErp } from "@/lib/erp-store";
import { Route as StudentRoute } from "@/routes/student";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (opts: unknown) => ({ options: opts }),
  useNavigate: () => vi.fn(),
}));

const StudentPortal = (StudentRoute.options as { component: React.ComponentType }).component;

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function setInputValue(el: HTMLInputElement | HTMLTextAreaElement, val: string) {
  const proto =
    el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  setter?.call(el, val);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

describe("Student Portal – Parent Chat & Behaviour Logs", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.localStorage.clear();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("exposes Parent Chat and Behaviour Logs inside Student Portal and StudentMoreServices", () => {
    act(() => {
      root.render(
        <ErpProvider>
          <StudentPortal />
        </ErpProvider>,
      );
    });

    expect(container.textContent).toContain("Parent Chat");
    expect(container.textContent).toContain("Behaviour Logs");

    const parentChatBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Parent Chat"),
    ) as HTMLButtonElement;
    act(() => {
      parentChatBtn.click();
    });
    expect(container.textContent).toContain("Parent–Teacher Chat (Aditya Rao)");

    const backBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Back to Home"),
    ) as HTMLButtonElement;
    act(() => {
      backBtn.click();
    });

    const behaviourBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Behaviour Logs"),
    ) as HTMLButtonElement;
    act(() => {
      behaviourBtn.click();
    });
    expect(container.textContent).toContain("Behaviour Logs — Aditya Rao");

    // Module isolation inside StudentMoreServices
    const aditya = INITIAL_STUDENTS[0]!;
    act(() => {
      root.render(
        <ErpProvider>
          <StudentMoreServices student={aditya} activeService="behavior" hideNav />
        </ErpProvider>,
      );
    });
    expect(container.textContent).toContain(
      "Led the inter-school Science Exhibition team to 1st place.",
    );
    expect(container.textContent).not.toContain("DIGITAL STUDENT ID");
  });

  it("displays and sends Parent Chat messages synced with FacultyMessagesView without interrupting Faculty", () => {
    const aditya = INITIAL_STUDENTS.find((s) => s.id === "stu-1")!;
    const ananya = INITIAL_STUDENTS.find((s) => s.id === "stu-2")!;

    act(() => {
      root.render(
        <ErpProvider>
          <div>
            <div data-testid="student-chat-box">
              <StudentParentChatView student={aditya} />
            </div>
            <div data-testid="faculty-chat-box">
              <FacultyMessagesView />
            </div>
          </div>
        </ErpProvider>,
      );
    });

    const stuBox = container.querySelector('[data-testid="student-chat-box"]') as HTMLElement;
    const facBox = container.querySelector('[data-testid="faculty-chat-box"]') as HTMLElement;

    expect(stuBox.textContent).toContain("Thank you ma'am, he will revise Chapter 4 tonight.");

    const input = stuBox.querySelector(
      'input[aria-label="Message class teacher"]',
    ) as HTMLInputElement;
    act(() => {
      setInputValue(input, "Will he have remedial maths on Saturday?");
    });
    const sendBtn = Array.from(stuBox.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Send"),
    ) as HTMLButtonElement;
    act(() => {
      sendBtn.click();
    });

    expect(stuBox.textContent).toContain("Will he have remedial maths on Saturday?");
    expect(facBox.textContent).toContain("Will he have remedial maths on Saturday?");

    // Sibling view for Ananya starts clean without Aditya's thread
    act(() => {
      root.render(
        <ErpProvider>
          <StudentParentChatView student={ananya} />
        </ErpProvider>,
      );
    });
    expect(container.textContent).toContain("Parent–Teacher Chat (Ananya Rao)");
    expect(container.textContent).toContain("No messages yet");
  });

  it("shows student-specific Behaviour Logs, filters by type, and reflects Faculty additions live", () => {
    const aditya = INITIAL_STUDENTS.find((s) => s.id === "stu-1")!;
    const ananya = INITIAL_STUDENTS.find((s) => s.id === "stu-2")!;

    act(() => {
      root.render(
        <ErpProvider>
          <div>
            <div data-testid="stu-beh-box">
              <StudentBehaviorView student={aditya} />
            </div>
            <div data-testid="fac-beh-box">
              <FacultyBehaviorView />
            </div>
          </div>
        </ErpProvider>,
      );
    });

    const stuBeh = container.querySelector('[data-testid="stu-beh-box"]') as HTMLElement;
    const facBeh = container.querySelector('[data-testid="fac-beh-box"]') as HTMLElement;

    // Sees Aditya's records only, not Ananya's
    expect(stuBeh.textContent).toContain("Teamwork & Leadership");
    expect(stuBeh.textContent).not.toContain("fraction simplification");

    // Filter to Positive records
    const positiveFilter = Array.from(stuBeh.querySelectorAll("button")).find((b) =>
      b.textContent?.startsWith("Positive ("),
    ) as HTMLButtonElement;
    act(() => {
      positiveFilter.click();
    });
    expect(stuBeh.textContent).toContain(
      "Led the inter-school Science Exhibition team to 1st place.",
    );
    expect(stuBeh.textContent).not.toContain("lab record on time");

    // Switch back to All and verify new record logged by Faculty appears immediately
    const allFilter = Array.from(stuBeh.querySelectorAll("button")).find((b) =>
      b.textContent?.startsWith("All ("),
    ) as HTMLButtonElement;
    act(() => {
      allFilter.click();
    });

    const obsInput = facBeh.querySelector("#beh-desc") as HTMLTextAreaElement;
    act(() => {
      setInputValue(obsInput, "Completed peer tutoring session with clarity.");
    });
    const saveRecordBtn = Array.from(facBeh.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Save Behavior Record"),
    ) as HTMLButtonElement;
    act(() => {
      saveRecordBtn.click();
    });
    expect(stuBeh.textContent).toContain("Completed peer tutoring session with clarity.");

    // Sibling filter: Ananya shows her own records
    act(() => {
      root.render(
        <ErpProvider>
          <StudentBehaviorView student={ananya} />
        </ErpProvider>,
      );
    });
    expect(container.textContent).toContain("fraction simplification");
  });

  it("filters Maths notes properly, previews/downloads PDFs, and renders clickable Meet links in LMS", () => {
    const aditya = INITIAL_STUDENTS.find((s) => s.id === "stu-1")!;
    const createObjectUrlSpy = vi.spyOn(URL, "createObjectURL");

    act(() => {
      root.render(
        <ErpProvider>
          <StudentMoreServices student={aditya} activeService="library" hideNav />
        </ErpProvider>,
      );
    });

    // Clicking "Maths" category pill shows "Quadratic Equations Formula Sheet" (seeded as Mathematics)
    const mathsPill = Array.from(container.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Maths",
    ) as HTMLButtonElement;
    act(() => {
      mathsPill.click();
    });
    expect(container.textContent).toContain("Quadratic Equations Formula Sheet");
    expect(container.textContent).not.toContain("Light, Shadows & Pinhole Camera Notes");

    // Clicking View opens modal with PDF iframe, Download link, and YouTube link
    const viewBtn = container.querySelector(
      'button[aria-label="View Quadratic Equations Formula Sheet"]',
    ) as HTMLButtonElement;
    act(() => {
      viewBtn.click();
    });
    const dialog = container.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog).not.toBeNull();
    expect(dialog.querySelector("iframe")?.getAttribute("src")).toContain("blob:");
    expect(dialog.querySelector('a[download="quadratic_formulas_x_a.pdf"]')).not.toBeNull();
    expect(dialog.querySelector('a[href*="youtube.com"]')).not.toBeNull();

    const closeBtn = dialog.querySelector(
      'button[aria-label="Close material preview"]',
    ) as HTMLButtonElement;
    act(() => {
      closeBtn.click();
    });

    // Clicking Download generates real downloadable PDF Blob URL
    const dlBtn = container.querySelector(
      'button[aria-label="Download Quadratic Equations Formula Sheet"]',
    ) as HTMLButtonElement;
    const beforeCalls = createObjectUrlSpy.mock.calls.length;
    act(() => {
      dlBtn.click();
    });
    expect(createObjectUrlSpy.mock.calls.length).toBeGreaterThan(beforeCalls);
    createObjectUrlSpy.mockRestore();

    // Online Classes in LMS renders clickable Meet link & accurate Maths note count
    act(() => {
      root.render(
        <ErpProvider>
          <StudentMoreServices student={aditya} activeService="lms" hideNav />
        </ErpProvider>,
      );
    });
    expect(container.textContent).toContain("https://meet.google.com/merlin-math-x");
    const joinMeetLink = container.querySelector(
      'a[href="https://meet.google.com/merlin-math-x"]',
    ) as HTMLAnchorElement;
    expect(joinMeetLink).not.toBeNull();
    expect(joinMeetLink.getAttribute("target")).toBe("_blank");

    const mathsLmsNotesBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("View & Download 1 Note"),
    ) as HTMLButtonElement;
    expect(mathsLmsNotesBtn).not.toBeUndefined();
    act(() => {
      mathsLmsNotesBtn.click();
    });
    expect(container.textContent).toContain("Study Materials & Notes");
    expect(container.textContent).toContain("Quadratic Equations Formula Sheet");
    expect(container.textContent).not.toContain("Light, Shadows & Pinhole Camera Notes");
  });

  it("prioritizes and auto-selects newly uploaded faculty quizzes live and across storage tabs", () => {
    const aditya = INITIAL_STUDENTS.find((s) => s.id === "stu-1")!;
    let triggerUpload: (() => void) | null = null;

    function QuizLiveHarness() {
      const { createQuiz } = useErp();
      triggerUpload = () => {
        createQuiz({
          className: "Class X - A",
          subject: "Mathematics",
          unit: "Unit 5: Trigonometry",
          topic: "Identities",
          title: "Live Trigonometry Quick Quiz",
          questions: [
            {
              question: "What is sin^2 x + cos^2 x?",
              options: ["0", "1", "2", "-1"],
              correctIndex: 1,
            },
          ],
        });
      };

      return (
        <div>
          <div data-testid="stu-dash-box">
            <StudentDashboardCards
              student={aditya}
              latestPct="91.0"
              latestGrade="A+"
              onOpenAssignments={() => undefined}
              onOpenLms={() => undefined}
              onOpenQuiz={() => undefined}
              onOpenResults={() => undefined}
              onOpenHallTicket={() => undefined}
            />
          </div>
          <div data-testid="stu-quiz-box">
            <StudentMoreServices student={aditya} activeService="quiz" hideNav />
          </div>
        </div>
      );
    }

    act(() => {
      root.render(
        <ErpProvider>
          <QuizLiveHarness />
        </ErpProvider>,
      );
    });

    const quizBox = container.querySelector('[data-testid="stu-quiz-box"]') as HTMLElement;
    const dashBox = container.querySelector('[data-testid="stu-dash-box"]') as HTMLElement;

    // Faculty-assigned Practice Quizzes renders ABOVE the daily StudentQuizView bank
    const quizHtml = quizBox.innerHTML;
    expect(quizHtml.indexOf("Practice Quizzes (Class X - A)")).toBeGreaterThan(-1);
    expect(quizHtml.indexOf("Practice Quizzes (Class X - A)")).toBeLessThan(
      quizHtml.indexOf("Practice quiz sections"),
    );

    // Select an older quiz first so auto-switching on new upload is exercised
    const selectEl = quizBox.querySelector(
      'select[aria-label="Select assigned quiz"]',
    ) as HTMLSelectElement;
    if (selectEl.options.length > 1) {
      act(() => {
        selectEl.value = selectEl.options[selectEl.options.length - 1]!.value;
        selectEl.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }

    // Faculty uploads a brand-new quiz -> immediately auto-selected on Student screen & Overview card
    act(() => {
      triggerUpload?.();
    });

    expect(quizBox.textContent).toContain("Live Trigonometry Quick Quiz");
    expect(quizBox.textContent).toContain("What is sin^2 x + cos^2 x?");
    expect(quizBox.textContent).toContain("Latest");
    expect(dashBox.textContent).toContain("Latest Quiz");
    expect(dashBox.textContent).toContain("Live Trigonometry Quick Quiz");

    // Answer and submit the newly uploaded quiz
    const optionOneBtn = Array.from(quizBox.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "1",
    ) as HTMLButtonElement;
    act(() => {
      optionOneBtn.click();
    });
    const submitBtn = Array.from(quizBox.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Submit Practice Quiz"),
    ) as HTMLButtonElement;
    act(() => {
      submitBtn.click();
    });
    expect(quizBox.textContent).toContain("Completed: 1/1 (100%)");

    // Cross-tab localStorage sync: external tab writes a newer quiz to merlinflow_erp_v17
    const crossTabQuiz = {
      id: "fq-cross-tab-1",
      className: "Class X - A",
      subject: "Science",
      unit: "Unit 6: Motion",
      topic: "Velocity",
      title: "Cross-Tab Physics Velocity Quiz",
      questions: [
        {
          id: "ct-q1",
          question: "SI unit of velocity is?",
          options: ["m/s", "m/s^2", "N", "J"],
          correctIndex: 0,
        },
      ],
      createdBy: "Mr. Arjun Verma",
      createdDate: "2026-12-05",
      createdAtLabel: "Just now",
    };
    const payload = JSON.stringify({
      quizzes: [crossTabQuiz, ...INITIAL_QUIZZES],
    });
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "merlinflow_erp_v17",
          newValue: payload,
        }),
      );
    });

    expect(quizBox.textContent).toContain("Cross-Tab Physics Velocity Quiz");
    expect(quizBox.textContent).toContain("SI unit of velocity is?");
    expect(dashBox.textContent).toContain("Cross-Tab Physics Velocity Quiz");
  });
});
