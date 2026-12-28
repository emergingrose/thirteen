import type { BurnMode, Prefs } from "../lib/ritual";
import { Choices, type Choice } from "./Choices";

const BURN_MODES: Choice<BurnMode>[] = [
  {
    value: "hand",
    label: "I’ll burn each manually",
    detail:
      "You'll manually burn each intention after seeing a notification. If you don’t get to it that day, it burns automatically at midnight.",
  },
  {
    value: "self",
    label: "Intentions burn by themselves",
    detail: "Each one burns on time, and a notification tells you it’s gone.",
  },
];

export function PrefsForm({
  prefs,
  onChange,
}: {
  prefs: Prefs;
  onChange: (prefs: Prefs) => void;
}) {
  return (
    <Choices
      title="How would you like the intentions to burn?"
      choices={BURN_MODES}
      value={prefs.burnMode}
      onChange={(burnMode) => onChange({ burnMode })}
    />
  );
}
