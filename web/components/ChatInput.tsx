"use client";

import { useState, FormEvent, Ref } from "react";

interface ChatInputProps {
  onSubmit: (question: string) => void;
  disabled?: boolean;
  placeholder?: string;
  /** Optional controlled value, so other parts of the page (like example questions) can fill the box. */
  value?: string;
  onChange?: (value: string) => void;
  inputRef?: Ref<HTMLInputElement>;
}

export default function ChatInput({
  onSubmit,
  disabled = false,
  placeholder = "Ask about My Morning Jacket...",
  value: controlledValue,
  onChange,
  inputRef,
}: ChatInputProps) {
  const [localValue, setLocalValue] = useState("");
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : localValue;
  const setValue = (next: string) => {
    if (!isControlled) setLocalValue(next);
    onChange?.(next);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed && !disabled) {
      onSubmit(trimmed);
      setValue("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="askbox">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        aria-label="Ask about My Morning Jacket"
        autoComplete="off"
      />
      <button type="submit" disabled={disabled || !value.trim()}>
        Ask →
      </button>
    </form>
  );
}
