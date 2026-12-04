import React, { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  VARIABLE_SUGGESTIONS,
  validateVariableName,
} from "@/lib/potion/helper";
import { Beaker, Sparkles, X } from "lucide-react";

interface VariablePromptModalProps {
  open: boolean;
  promptKey: number;
  mode: "create" | "rename";
  initialValue: string;
  existingNames: string[];
  onConfirm: (name: string) => void;
  onCancel: () => void;
}

interface VariablePromptFieldsProps {
  mode: "create" | "rename";
  initialValue: string;
  existingNames: string[];
  onConfirm: (name: string) => void;
}

const VariablePromptFields: React.FC<VariablePromptFieldsProps> = ({
  mode,
  initialValue,
  existingNames,
  onConfirm,
}) => {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  const unusedSuggestions = VARIABLE_SUGGESTIONS.filter(
    (suggestion) =>
      !existingNames.some(
        (existing) => existing.toLowerCase() === suggestion.toLowerCase(),
      ),
  ).slice(0, 4);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateVariableName(
      value,
      existingNames,
      mode === "rename" ? initialValue : undefined,
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    onConfirm(value.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label
          htmlFor="potion-variable-name"
          className="block text-xs font-mono text-zinc-200"
        >
          Variable Name (letters, numbers, underscore, no spaces)
        </label>
        <input
          id="potion-variable-name"
          type="text"
          value={value}
          autoFocus
          maxLength={24}
          placeholder="e.g. potion, cupA, temp"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "potion-var-error" : undefined}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
        />

        {error && (
          <p
            id="potion-var-error"
            role="alert"
            className="text-xs text-amber-300 font-medium"
          >
            {error}
          </p>
        )}
      </div>

      {mode === "create" && unusedSuggestions.length > 0 && (
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-300">
            <Sparkles className="size-3 text-emerald-400" aria-hidden="true" />
            <span>Quick ideas:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {unusedSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setValue(suggestion);
                  setError(null);
                }}
                className="min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded-md border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 hover:border-emerald-500/60 text-xs font-mono text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2.5">
        <Dialog.Close
          type="button"
          className="min-h-[44px] sm:min-h-[34px] px-4 py-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          Cancel
        </Dialog.Close>
        <button
          type="submit"
          className="min-h-[44px] sm:min-h-[34px] px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          {mode === "rename" ? "Save Name" : "Create Variable"}
        </button>
      </div>
    </form>
  );
};

export const VariablePromptModal: React.FC<VariablePromptModalProps> = ({
  open,
  promptKey,
  mode,
  initialValue,
  existingNames,
  onConfirm,
  onCancel,
}) => {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onCancel();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[100010] bg-zinc-950/80 backdrop-blur-sm" />
        <Dialog.Viewport className="fixed inset-0 z-[100010] flex items-center justify-center p-4">
          <Dialog.Popup className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-900 p-5 sm:p-6 shadow-2xl space-y-5 outline-none">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-lg border border-amber-500/40 bg-amber-500/15 flex items-center justify-center text-amber-300 shrink-0">
                  <Beaker className="size-4" aria-hidden="true" />
                </div>
                <div>
                  <Dialog.Title className="text-base font-bold text-white">
                    {mode === "rename"
                      ? "Rename Variable Beaker"
                      : "Name Your Variable Beaker"}
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-zinc-300 mt-0.5">
                    {mode === "rename"
                      ? "Pick a clear single-word label without spaces."
                      : "Variables hold numbers you can update and pour into flasks."}
                  </Dialog.Description>
                </div>
              </div>

              <Dialog.Close
                type="button"
                aria-label="Close dialog"
                className="min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center rounded-md text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <X className="size-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {open && (
              <VariablePromptFields
                key={promptKey}
                mode={mode}
                initialValue={initialValue}
                existingNames={existingNames}
                onConfirm={onConfirm}
              />
            )}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
