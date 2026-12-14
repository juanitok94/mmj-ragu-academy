"use client";

import { useEffect, useState } from "react";

interface ChatMessageProps {
  content: string;
  isUser: boolean;
  isStreaming?: boolean;
}

export default function ChatMessage({
  content,
  isUser,
  isStreaming = false,
}: ChatMessageProps) {
  const [displayedContent, setDisplayedContent] = useState("");
  const [isComplete, setIsComplete] = useState(!isStreaming);

  useEffect(() => {
    if (!isStreaming) {
      setDisplayedContent(content);
      setIsComplete(true);
      return;
    }

    setDisplayedContent("");
    setIsComplete(false);
    let index = 0;

    const timer = setInterval(() => {
      if (index < content.length) {
        setDisplayedContent(content.slice(0, index + 1));
        index++;
      } else {
        setIsComplete(true);
        clearInterval(timer);
      }
    }, 30);

    return () => clearInterval(timer);
  }, [content, isStreaming]);

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} w-full`}>
      <div className={`bubble ${isUser ? "bubble-user" : "bubble-bot"}`}>
        <p className="break-words whitespace-pre-wrap m-0">
          {displayedContent}
          {!isComplete && (
            <span className="inline-block animate-blink ml-0.5" style={{ color: "var(--mint)" }}>
              |
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
