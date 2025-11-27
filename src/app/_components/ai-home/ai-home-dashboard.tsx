"use client";

import { useState } from "react";
import {
  BarChart3Icon,
  CalendarClockIcon,
  SearchIcon,
  SparklesIcon,
} from "lucide-react";
import { ActionCard } from "./action-card";
import { AIChatInterface } from "./ai-chat-interface";
import type { User } from "better-auth";

export function AIHomeDashboard({ user }: { isAdmin: boolean, user: User }) {
  const [showChat, setShowChat] = useState(false);

  const getTimeOfDayGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return "Morning";
    } else if (hour >= 12 && hour < 17) {
      return "Afternoon";
    } else {
      return "Evening";
    }
  };

  const handleActionClick = (action: string) => {
    console.log("Action clicked:", action);
    setShowChat(true);
  };

  return (
    <div className="flex h-full min-h-screen flex-col bg-background">
      {!showChat ? (
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
          {/* Greeting Section */}
          <div className="mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 text-center">
            <div className="mb-6 flex justify-center">
              <div className="rounded-2xl bg-gradient-to-br from-[#7164e8]/20 to-[#695cdf]/5 p-5 shadow-lg">
                <SparklesIcon className="h-10 w-10 text-[#695cdf]" />
              </div>
            </div>
            <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground">
              {getTimeOfDayGreeting()} {user.name},
            </h1>
            <p className="text-lg text-muted-foreground">
              How can I help you today?
            </p>
          </div>

          {/* Action Cards Grid */}
          <div className="w-full max-w-4xl">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "100ms", animationFillMode: "backwards" }}>
                <ActionCard
                  title="Generate Report"
                  icon={
                    <BarChart3Icon className="h-8 w-8 text-primary" />
                  }
                  onClick={() => handleActionClick("generate-report")}
                />
              </div>
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "200ms", animationFillMode: "backwards" }}>
                <ActionCard
                  title="Recap The Week"
                  icon={
                    <CalendarClockIcon className="h-8 w-8 text-primary" />
                  }
                  onClick={() => handleActionClick("recap-week")}
                />
              </div>
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "300ms", animationFillMode: "backwards" }}>
                <ActionCard
                  title="Research Account"
                  icon={
                    <SearchIcon className="h-8 w-8 text-primary" />
                  }
                  onClick={() => handleActionClick("research-account")}
                />
              </div>
            </div>
          </div>

          {/* Quick Prompt Input */}
          <div className="mt-12 w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "400ms", animationFillMode: "backwards" }}>
            <button
              onClick={() => setShowChat(true)}
              className="group w-full rounded-xl border border-input bg-card px-4 py-3 text-left text-sm text-muted-foreground shadow-sm transition-all hover:border-primary/50 hover:bg-accent/50 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <SparklesIcon className="h-5 w-5 text-primary" />
                <span>
                  Ask me anything about your accounts, deals, or workflows...
                </span>
              </div>
            </button>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              AI Command can make mistakes
            </p>
          </div>
        </div>
      ) : (
        <div className="flex h-screen flex-col">
          {/* Header */}
          <div className="border-b border-border bg-card/50 px-6 py-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowChat(false)}
                  className="rounded-lg p-2 transition-colors hover:bg-accent"
                >
                  <svg
                    className="h-5 w-5 text-muted-foreground"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-primary/10 p-2">
                    <SparklesIcon className="h-4 w-4 text-primary" />
                  </div>
                  <h2 className="font-semibold text-foreground">AI Assistant</h2>
                </div>
              </div>
              <button
                onClick={() => setShowChat(false)}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                New Thread
              </button>
            </div>
          </div>

          {/* Chat Interface */}
          <AIChatInterface />
        </div>
      )}
    </div>
  );
}

