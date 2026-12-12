import { createFileRoute } from "@tanstack/react-router";
import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useScenario } from "@/components/coolbeam/scenario-context";
import { IllustrativeBadge, PageHeader, Panel } from "@/components/coolbeam/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { copilotReply, suggestedPrompts } from "@/lib/copilot";
import { cn } from "@/lib/utils";

const description =
  "Ask plain-language questions about the current heat scenario. A preview with scripted, illustrative answers.";

export const Route = createFileRoute("/copilot")({
  head: () => ({
    meta: [
      { title: "AI Climate Copilot — CoolBeam AI" },
      { name: "description", content: description },
      { property: "og:title", content: "AI Climate Copilot — CoolBeam AI" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CopilotPage,
});

type Message = { id: number; from: "user" | "copilot"; text: string };

const welcome: Message = {
  id: 0,
  from: "copilot",
  text: "Hello. This is a preview of the copilot. No AI model is connected yet, so I answer from the sample heat scenario with scripted replies. Try one of the suggestions below.",
};

function CopilotPage() {
  const { results, conditions } = useScenario();
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length > 1) endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages]);

  const ask = (text: string) => {
    const question = text.trim();
    if (!question) return;
    const reply = copilotReply(question, results, conditions);
    setMessages((prev) => [
      ...prev,
      { id: prev.length, from: "user", text: question },
      { id: prev.length + 1, from: "copilot", text: reply },
    ]);
    setDraft("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
  };

  return (
    <div>
      <PageHeader eyebrow="AI Climate Copilot" title="Ask about your scenario">
        A preview of the assistant. Answers are scripted from the sample data and reflect the plan
        you set in Heat Intelligence.
      </PageHeader>

      <Panel className="mx-auto max-w-3xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Conversation</h2>
          <IllustrativeBadge label="Illustrative · no AI connected" />
        </div>

        <div
          role="log"
          aria-label="Conversation"
          className="h-[26rem] space-y-3 overflow-y-auto rounded-xl bg-secondary p-3 sm:p-4"
        >
          {messages.map((m) => (
            <div key={m.id} className={cn("flex", m.from === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  m.from === "user"
                    ? "rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-bl-sm border bg-card text-foreground",
                )}
              >
                {m.text}
                {m.from === "copilot" && m.id !== 0 ? (
                  <span className="mt-1.5 block text-[11px] font-semibold uppercase tracking-wide text-teal-strong">
                    Illustrative answer
                  </span>
                ) : null}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {suggestedPrompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => ask(p)}
              className="rounded-full border bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:border-teal hover:bg-accent"
            >
              {p}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="mt-4 flex gap-2">
          <Input
            aria-label="Your question"
            placeholder="Ask about heat, zones or measures"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="min-w-0"
          />
          <Button type="submit" disabled={draft.trim() === ""} className="shrink-0">
            <SendHorizontal className="size-4" aria-hidden="true" />
            Send
          </Button>
        </form>
      </Panel>
    </div>
  );
}
