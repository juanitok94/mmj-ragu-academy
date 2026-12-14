"use client";

import { useEffect, useRef, useState, KeyboardEvent } from "react";
import { bandScene, recordScene, ragScene } from "./onboardingScenes";

interface Page {
  scene: string;
  eyebrow: string;
  title: string;
  copy: string;
  flavor?: string;
  examples?: string[];
}

const PAGES: Page[] = [
  {
    scene: bandScene,
    eyebrow: "01 / Hey there, Jacket fan",
    title: "Welcome to the RAGu.",
    copy: "Somewhere between the music, the magic, and the wonderfully weird world of My Morning Jacket, there's always something new to discover. This is your place to get a little deeper into it all.",
    flavor: "✦  Made for the endlessly curious  ✦",
  },
  {
    scene: recordScene,
    eyebrow: "02 / Down the rabbit hole",
    title: "For the love of the Jacket.",
    copy: "The records. The live shows. The stories behind the songs. My Morning Jacket has inspired a devoted community of fans, each with their own piece of the story. RAGu Academy is an invitation to explore that world.",
    flavor: "For the newly initiated and the lifelong fan.",
  },
  {
    scene: ragScene,
    eyebrow: "03 / A little nerdy, in a good way",
    title: "So, what is RAGu?",
    copy: "RAG stands for Retrieval-Augmented Generation. Think of it as AI with a research partner: it looks for relevant information before putting together an answer. All you need to bring is your curiosity.",
    examples: [
      "How did the band get its name?",
      "What's the story behind Z?",
      "How has the lineup changed?",
    ],
  },
];

interface OnboardingDialogProps {
  open: boolean;
  onClose: () => void;
  onPickExample: (question: string) => void;
}

export default function OnboardingDialog({
  open,
  onClose,
  onPickExample,
}: OnboardingDialogProps) {
  const [step, setStep] = useState(0);
  const modalRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Start on the first screen each time the dialog opens.
  useEffect(() => {
    if (open) {
      setStep(0);
      closeRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  const page = PAGES[step];
  const isLast = step === PAGES.length - 1;

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "Tab" && modalRef.current) {
      const buttons = Array.from(
        modalRef.current.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")
      );
      if (buttons.length === 0) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div
      className="overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <section
        ref={modalRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-heading"
        aria-describedby="onboarding-copy"
      >
        <div className="hud">
          <span>✳ &nbsp; RAGu ACADEMY / FIELD GUIDE</span>
          <button
            ref={closeRef}
            className="close"
            onClick={onClose}
            aria-label="Close introduction"
          >
            ×
          </button>
        </div>

        <div className="scene" dangerouslySetInnerHTML={{ __html: page.scene }} />
        <div className="eyebrow">{page.eyebrow}</div>
        <h2 id="onboarding-heading">{page.title}</h2>
        <div className="copy" id="onboarding-copy">
          {page.copy}
        </div>

        <div className="examples">
          {page.examples ? (
            page.examples.map((q) => (
              <button key={q} className="chip" onClick={() => onPickExample(q)}>
                {q}
              </button>
            ))
          ) : (
            <span className="flavor">{page.flavor}</span>
          )}
        </div>

        <div className="foot">
          <button className="skip" onClick={onClose}>
            Skip intro
          </button>
          <div className="steps">
            {PAGES.map((_, i) => (
              <button
                key={i}
                className={i === step ? "active" : ""}
                aria-label={`Go to screen ${i + 1}`}
                aria-current={i === step ? "step" : undefined}
                onClick={() => setStep(i)}
              />
            ))}
          </div>
          <div className="nav">
            <button
              className="back"
              aria-label="Previous screen"
              disabled={step === 0}
              onClick={() => {
                if (step > 0) {
                  setStep(step - 1);
                  if (step - 1 === 0) nextRef.current?.focus();
                }
              }}
            >
              ←
            </button>
            <button
              ref={nextRef}
              className="next"
              onClick={() => (isLast ? onClose() : setStep(step + 1))}
            >
              {isLast ? "Let's jam! →" : "Next →"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
