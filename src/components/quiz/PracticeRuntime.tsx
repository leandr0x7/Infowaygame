"use client";

import { KeyboardSimulator } from "@/components/quiz/keyboard/KeyboardSimulator";
import { WindowsSimulator } from "@/components/quiz/windows/WindowsSimulator";
import { WordSimulator } from "@/components/quiz/word/WordSimulator";
import {
  isKeyboardPractice,
  isWordPractice,
  type ParsedPracticeConfig,
} from "@/lib/simulator/parse-config";

interface PracticeRuntimeProps {
  config: ParsedPracticeConfig;
  questaoId: string;
  onSuccess: () => void;
}

export function PracticeRuntime({
  config,
  questaoId,
  onSuccess,
}: PracticeRuntimeProps) {
  if (isKeyboardPractice(config)) {
    return (
      <KeyboardSimulator
        key={questaoId}
        config={config}
        onSuccess={onSuccess}
      />
    );
  }
  if (isWordPractice(config)) {
    return (
      <WordSimulator key={questaoId} config={config} onSuccess={onSuccess} />
    );
  }
  return (
    <WindowsSimulator key={questaoId} config={config} onSuccess={onSuccess} />
  );
}
