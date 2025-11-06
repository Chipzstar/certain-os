"use client";

import { useState } from "react";
import {
  RiBookLine,
  RiCheckboxLine,
  RiSendPlaneLine,
  RiAddLine,
} from "@remixicon/react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface MeetingAIAssistantBarProps {
  meetingId: string;
  meetingTitle?: string;
}

interface Suggestion {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const suggestions: Suggestion[] = [
  {
    id: "library",
    label: "Library",
    icon: <RiBookLine className="h-4 w-4" />,
  },
  {
    id: "todo",
    label: "Create a To-Do-List",
    icon: <RiCheckboxLine className="h-4 w-4" />,
  },
  {
    id: "more",
    label: "... +1",
    icon: <RiAddLine className="h-4 w-4" />,
  },
];

export function MeetingAIAssistantBar({
  meetingId,
  meetingTitle: _meetingTitle,
}: MeetingAIAssistantBarProps) {
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    // TODO: Integrate with assistant-ui when API route is ready
    // For now, this is a placeholder that will be replaced with:
    // const { status, submit } = useAssistant({ api: "/api/meetings/assistant" });
    
    setIsProcessing(true);
    console.log("Submitting question:", input, "for meeting:", meetingId);
    
    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false);
      setInput("");
    }, 2000);
  };

  const handleSuggestionClick = (suggestionId: string) => {
    // TODO: Handle suggestion clicks
    console.log("Suggestion clicked:", suggestionId);
  };

  return (
    <div className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 px-0">
      {/* Floating Assistant Bar */}
      <div className="rounded-2xl border border-blue-200 bg-white/95 p-3 shadow-xl ring-1 ring-black/5 backdrop-blur supports-[backdrop-filter]:bg-white/80">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          {/* Suggestion Buttons */}
          <div className="flex items-center gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion.id}
                type="button"
                onClick={() => handleSuggestionClick(suggestion.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:border-gray-300 hover:shadow",
                  suggestion.id === "more" && "opacity-60"
                )}
              >
                {suggestion.icon}
                <span>{suggestion.label}</span>
              </button>
            ))}
          </div>

          {/* Input Field */}
          <div className="flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask follow-up question or use one of the suggestions below..."
              disabled={isProcessing}
              className="w-full rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200/50 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          {/* Send Button */}
          <Button
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="flex items-center gap-2 bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            <RiSendPlaneLine className="h-4 w-4" />
            <span>Send message</span>
          </Button>
        </form>
      </div>
    </div>
  );
}

