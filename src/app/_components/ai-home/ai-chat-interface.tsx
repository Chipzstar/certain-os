"use client";

import { useState } from "react";
import { ArrowUpIcon, Loader2Icon, SparklesIcon } from "lucide-react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Progress } from "~/components/ui/progress";
import { AccountSelector } from "./account-selector";
import { Textarea } from "~/components/ui/textarea";

interface ThinkingStep {
  id: string;
  title: string;
  status: "pending" | "in-progress" | "complete";
}

export function AIChatInterface() {
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState<ThinkingStep[]>([]);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    // Simulate AI processing
    setIsProcessing(true);
    setProgress(0);
    setCurrentStep(0);

    // Example thinking steps based on the image
    const steps: ThinkingStep[] = [
      {
        id: "1",
        title: "Getting the latest news about Rox Data Corp.",
        status: "pending",
      },
      {
        id: "2",
        title: "Listing all notes related to Rox Data Corp.",
        status: "pending",
      },
      {
        id: "3",
        title: "Listing all meeting transcripts related to Rox Data Corp.",
        status: "pending",
      },
      {
        id: "4",
        title: "Listing all emails related to Rox Data Corp.",
        status: "pending",
      },
      {
        id: "5",
        title:
          "Creating an interactive account report for Rox Data Corp. including the latest news and private information from notes, transcripts, and emails",
        status: "pending",
      },
    ];

    setThinkingSteps(steps);

    // Simulate progress
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setCurrentStep(step);
      setProgress((step / steps.length) * 100);

      setThinkingSteps((prev) =>
        prev.map((s, idx) => ({
          ...s,
          status:
            idx < step - 1
              ? "complete"
              : idx === step - 1
                ? "in-progress"
                : "pending",
        })),
      );

      if (step >= steps.length) {
        clearInterval(interval);
        setTimeout(() => {
          setIsProcessing(false);
          setInput("");
        }, 1000);
      }
    }, 2000);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {/* Welcome Message */}
        {!isProcessing && thinkingSteps.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mb-4 flex justify-center">
                <div className="rounded-full bg-primary/10 p-4">
                  <SparklesIcon className="h-8 w-8 text-primary" />
                </div>
              </div>
              <h2 className="mb-2 text-2xl font-semibold text-foreground">
                Hey Alex,
              </h2>
              <p className="text-muted-foreground">How can I help you today?</p>
            </div>
          </div>
        )}

        {/* Processing View */}
        {isProcessing && (
          <div className="mx-auto max-w-3xl space-y-6">
            {/* Progress Header */}
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-primary/10 p-2">
                    <Loader2Icon className="h-5 w-5 animate-spin text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-card-foreground">
                      Interactive account report for Rox Data Corp.
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Step {currentStep} of {thinkingSteps.length}
                    </p>
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">
                  {Math.ceil(((thinkingSteps.length - currentStep) * 2) / 60)}{" "}
                  min left
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* Thinking Steps */}
            <div className="space-y-4">
              {thinkingSteps.map((step, idx) => (
                <div
                  key={step.id}
                  className={cn(
                    "rounded-lg border border-border bg-card p-4 transition-all",
                    step.status === "complete" && "border-green-500/20 bg-green-500/5",
                    step.status === "in-progress" &&
                      "border-primary/50 bg-primary/5",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                      {step.status === "complete" && (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
                          <svg
                            className="h-4 w-4 text-white"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                      {step.status === "in-progress" && (
                        <Loader2Icon className="h-6 w-6 animate-spin text-primary" />
                      )}
                      {step.status === "pending" && (
                        <div className="h-6 w-6 rounded-full border-2 border-muted" />
                      )}
                    </div>
                    <p
                      className={cn(
                        "text-sm",
                        step.status === "complete"
                          ? "text-muted-foreground"
                          : "text-card-foreground",
                      )}
                    >
                      {step.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-background/95 px-4 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          <div className="mb-3 flex items-center gap-2">
            <AccountSelector />
          </div>
          <div className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything about your accounts, deals, or workflows..."
                disabled={isProcessing}
                rows={1}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                className="w-full resize-none rounded-xl border border-input bg-card px-4 py-3 pr-12 text-sm text-card-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || isProcessing}
                className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-lg"
              >
                {isProcessing ? (
                  <Loader2Icon className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowUpIcon className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            AI Command can make mistakes
          </p>
        </form>
      </div>
    </div>
  );
}

