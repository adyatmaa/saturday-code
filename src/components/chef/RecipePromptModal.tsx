import React, { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  PARAM_1_SUGGESTIONS,
  PARAM_2_SUGGESTIONS,
  validateChefIdentifier,
} from "@/lib/chef/helper";
import { ChefHat, Sparkles, X } from "lucide-react";

export interface NewRecipeConfig {
  name: string;
  params: string[];
  returnsValue: boolean;
}

interface RecipePromptModalProps {
  open: boolean;
  promptKey: number;
  level: number;
  existingNames: string[];
  suggestedNames: string[];
  onConfirm: (recipe: NewRecipeConfig) => void;
  onCancel: () => void;
}

interface RecipePromptFieldsProps {
  level: number;
  existingNames: string[];
  suggestedNames: string[];
  onConfirm: (recipe: NewRecipeConfig) => void;
}

const RecipePromptFields: React.FC<RecipePromptFieldsProps> = ({
  level,
  existingNames,
  suggestedNames,
  onConfirm,
}) => {
  const isBillDefault = level === 12 || level === 13 || level === 15;
  const allowParam1 = level >= 9;
  const allowParam2 = level >= 11;
  const allowReturn = level >= 12;

  const [name, setName] = useState("");
  const [param1, setParam1] = useState("");
  const [param2, setParam2] = useState("");
  const [returnsValue, setReturnsValue] = useState(isBillDefault);
  const [error, setError] = useState<string | null>(null);

  const unusedRecipeSuggestions = suggestedNames
    .filter(
      (suggestion) =>
        !existingNames.some(
          (existing) => existing.toLowerCase() === suggestion.toLowerCase(),
        ),
    )
    .slice(0, 3);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nameError = validateChefIdentifier(name, existingNames, "recipe");
    if (nameError) {
      setError(nameError);
      return;
    }

    const p1Trim = param1.trim();
    const p2Trim = param2.trim();

    if (returnsValue && p1Trim.length === 0) {
      setError(
        "Functions that return a number need at least Input 1 (for example 'count' or 'plates').",
      );
      return;
    }

    if (p2Trim.length > 0 && p1Trim.length === 0) {
      setError("Fill in Input 1 before adding Input 2.");
      return;
    }

    if (p1Trim.length > 0) {
      const p1Error = validateChefIdentifier(p1Trim, [name.trim()], "input");
      if (p1Error) {
        setError(p1Error);
        return;
      }
    }

    if (p2Trim.length > 0) {
      const p2Error = validateChefIdentifier(
        p2Trim,
        [name.trim(), p1Trim],
        "second input",
      );
      if (p2Error) {
        setError(p2Error);
        return;
      }
    }

    const params: string[] = [];
    if (p1Trim.length > 0) params.push(p1Trim);
    if (p2Trim.length > 0) params.push(p2Trim);

    onConfirm({
      name: name.trim(),
      params,
      returnsValue: allowReturn && returnsValue,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label
          htmlFor="chef-recipe-name"
          className="block text-xs font-mono text-zinc-200"
        >
          Recipe Name (letters, numbers, underscore, no spaces)
        </label>
        <input
          id="chef-recipe-name"
          type="text"
          value={name}
          autoFocus
          maxLength={24}
          placeholder={suggestedNames[0] ? `e.g. ${suggestedNames[0]}` : "e.g. makeToast"}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "chef-recipe-error" : undefined}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
        />

        {unusedRecipeSuggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-300">
              <Sparkles
                className="size-3 text-emerald-400"
                aria-hidden="true"
              />
              <span>Ideas:</span>
            </span>
            {unusedRecipeSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setName(suggestion);
                  setError(null);
                }}
                className="min-h-[44px] sm:min-h-[28px] px-2.5 py-1 rounded-md border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 hover:border-emerald-500/60 text-xs font-mono text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      {allowParam1 && (
        <div className="space-y-2 pt-1 border-t border-zinc-800/80">
          <label
            htmlFor="chef-param-1"
            className="block text-xs font-mono text-zinc-200"
          >
            Input 1 Parameter {returnsValue ? "(required)" : "(optional)"}
          </label>
          <input
            id="chef-param-1"
            type="text"
            value={param1}
            maxLength={24}
            placeholder="e.g. filling, layers, count"
            onChange={(e) => {
              setParam1(e.target.value);
              if (error) setError(null);
            }}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
          />
          <div className="flex flex-wrap gap-1.5">
            {PARAM_1_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setParam1(suggestion);
                  setError(null);
                }}
                className="min-h-[44px] sm:min-h-[26px] px-2 py-0.5 rounded border border-zinc-700 bg-zinc-800/80 hover:border-purple-400/60 text-[11px] font-mono text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {allowParam2 && (
        <div className="space-y-2 pt-1 border-t border-zinc-800/80">
          <label
            htmlFor="chef-param-2"
            className="block text-xs font-mono text-zinc-200"
          >
            Input 2 Parameter (optional)
          </label>
          <input
            id="chef-param-2"
            type="text"
            value={param2}
            maxLength={24}
            placeholder="e.g. topping, salads, price"
            onChange={(e) => {
              setParam2(e.target.value);
              if (error) setError(null);
            }}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40"
          />
          <div className="flex flex-wrap gap-1.5">
            {PARAM_2_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setParam2(suggestion);
                  setError(null);
                }}
                className="min-h-[44px] sm:min-h-[26px] px-2 py-0.5 rounded border border-zinc-700 bg-zinc-800/80 hover:border-purple-400/60 text-[11px] font-mono text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {allowReturn && (
        <div className="pt-1 border-t border-zinc-800/80">
          <label
            htmlFor="chef-returns-number"
            className="flex items-center justify-between gap-3 rounded-lg border border-zinc-700 bg-zinc-950/70 px-3 py-2.5 cursor-pointer"
          >
            <div className="space-y-0.5">
              <span className="text-xs font-mono font-semibold text-zinc-100 block">
                Returns a number
              </span>
              <span className="text-[11px] text-zinc-300 block">
                Use when this function calculates a coin bill and ends with
                return.
              </span>
            </div>
            <input
              id="chef-returns-number"
              type="checkbox"
              checked={returnsValue}
              onChange={(e) => {
                setReturnsValue(e.target.checked);
                if (error) setError(null);
              }}
              className="size-4 accent-emerald-500 cursor-pointer shrink-0"
            />
          </label>
        </div>
      )}

      {error && (
        <p
          id="chef-recipe-error"
          role="alert"
          className="text-xs text-amber-300 font-medium"
        >
          {error}
        </p>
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
          Create Recipe
        </button>
      </div>
    </form>
  );
};

export const RecipePromptModal: React.FC<RecipePromptModalProps> = ({
  open,
  promptKey,
  level,
  existingNames,
  suggestedNames,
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
          <Dialog.Popup className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-900 p-5 sm:p-6 shadow-2xl space-y-5 outline-none max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-lg border border-purple-400/50 bg-purple-500/15 flex items-center justify-center text-purple-200 shrink-0">
                  <ChefHat className="size-4" aria-hidden="true" />
                </div>
                <div>
                  <Dialog.Title className="text-base font-bold text-white">
                    Create a Kitchen Recipe
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-zinc-300 mt-0.5">
                    Give your reusable block steps a clear name to call anytime.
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
              <RecipePromptFields
                key={promptKey}
                level={level}
                existingNames={existingNames}
                suggestedNames={suggestedNames}
                onConfirm={onConfirm}
              />
            )}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
