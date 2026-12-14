"use client";

import { useEffect, useRef, useState } from "react";
import ChatInput from "@/components/ChatInput";
import ChatMessage from "@/components/ChatMessage";
import BlinkingCursor from "@/components/BlinkingCursor";
import OnboardingDialog from "@/components/OnboardingDialog";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  isStreaming?: boolean;
}

// Remembers that this browser has already seen (or skipped) the intro.
const INTRO_SEEN_KEY = "mmj-ragu-academy:intro-seen";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [introOpen, setIntroOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const aboutRef = useRef<HTMLButtonElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Show the intro automatically on a first visit only.
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(INTRO_SEEN_KEY)) setIntroOpen(true);
    } catch {
      // Storage blocked (private mode etc.): skip the auto-open.
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  const rememberIntroSeen = () => {
    try {
      window.localStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // ignore
    }
  };

  const closeIntro = () => {
    rememberIntroSeen();
    setIntroOpen(false);
    requestAnimationFrame(() => aboutRef.current?.focus());
  };

  const pickExample = (question: string) => {
    rememberIntroSeen();
    setDraft(question);
    setIntroOpen(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSubmit = async (question: string) => {
    const userMessage: Message = {
      id: crypto.randomUUID(),
      content: question,
      isUser: true,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Request failed");
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        content: data.answer,
        isUser: false,
        isStreaming: true,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        content: err instanceof Error ? err.message : "Something went wrong.",
        isUser: false,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const hasChat = messages.length > 0 || isLoading;

  const input = (
    <ChatInput
      onSubmit={handleSubmit}
      disabled={isLoading}
      value={draft}
      onChange={setDraft}
      inputRef={inputRef}
    />
  );

  return (
    <>
      <div
        inert={introOpen}
        className="flex flex-col min-h-[100dvh] px-4 sm:px-7 pt-5 sm:pt-7"
      >
        <div className="topline">
          <span>✳ &nbsp; THE MMJ UNIVERSE</span>
          <span>● &nbsp; ONLINE</span>
        </div>

        {!hasChat ? (
          <main className="flex-1 flex flex-col items-center text-center pb-24">
            <h1 className="brand mt-[clamp(70px,19vh,210px)]">
              MMJ <span>RAGu</span>
              <br />
              ACADEMY
            </h1>
            <p className="sub mt-5 mb-8">
              A little more curious.
              <br />
              A little deeper down the rabbit hole.
            </p>
            <div className="w-full max-w-[620px]">{input}</div>
            <p className="tagline mt-4 max-w-[540px]">
              The music. The people. The stories behind it all.
            </p>
          </main>
        ) : (
          <>
            <header className="shrink-0 pt-6 pb-4 text-center">
              <h1 className="brand brand-compact">
                MMJ <span>RAGu</span> ACADEMY
              </h1>
            </header>

            <main
              className="flex-1 overflow-y-auto pb-4 flex flex-col gap-4 w-full max-w-3xl mx-auto"
              aria-live="polite"
            >
              {messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  content={msg.content}
                  isUser={msg.isUser}
                  isStreaming={msg.isStreaming}
                />
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bubble bubble-bot">
                    <BlinkingCursor />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </main>

            {/* Bottom padding leaves room for the About button on the left */}
            <footer className="sticky bottom-0 shrink-0 w-full max-w-3xl mx-auto pt-4 pb-[max(80px,env(safe-area-inset-bottom))] bg-[linear-gradient(transparent,#090f15_24px)]">
              {input}
            </footer>
          </>
        )}
      </div>

      <button
        ref={aboutRef}
        className="about"
        inert={introOpen}
        onClick={() => setIntroOpen(true)}
      >
        <b aria-hidden>▣</b> About the RAGu
      </button>

      <OnboardingDialog open={introOpen} onClose={closeIntro} onPickExample={pickExample} />
    </>
  );
}
