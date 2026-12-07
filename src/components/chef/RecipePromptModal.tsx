import React, { useEffect, useRef, useState } from "react";
import { Button } from "@base-ui/react/button";
import { Dialog } from "@base-ui/react/dialog";
import { Field } from "@base-ui/react/field";
import { Form } from "@base-ui/react/form";
import { Switch } from "@base-ui/react/switch";
import {
  PARAM_1_SUGGESTIONS,
  PARAM_2_SUGGESTIONS,
  validateChefIdentifier,
} from "@/lib/chef/helper";
import { ChefHat, X } from "lucide-react";

export interface NewRecipeConfig {
  name: string;
  params: string[];
  returnsValue: boolean;
}

interface RecipeFormValues {
  name: string;
  param1?: string;
  param2?: string;
  returnsValue?: boolean;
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

const INPUT_CONTROL_CLASS =
  "w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-700 data-[invalid]:border-amber-400 text-sm font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40 data-[invalid]:focus:border-amber-400 data-[invalid]:focus:ring-amber-400/40";

const PARAM_CONTROL_CLASS =
  "w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 data-[invalid]:border-amber-400 text-xs font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40 data-[invalid]:focus:border-amber-400 data-[invalid]:focus:ring-amber-400/40";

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

  const formActionsRef = useRef<Form.Actions | null>(null);
  const prevReturnsRef = useRef(isBillDefault);
  const prevParam1Ref = useRef("");

  useEffect(() => {
    if (prevReturnsRef.current !== returnsValue) {
      prevReturnsRef.current = returnsValue;
      if (!returnsValue && allowParam1) {
        formActionsRef.current?.validate("param1");
      }
    }
  }, [returnsValue, allowParam1]);

  useEffect(() => {
    if (prevParam1Ref.current !== param1) {
      prevParam1Ref.current = param1;
      if (allowParam2 && param2.trim().length > 0) {
        formActionsRef.current?.validate("param2");
      }
    }
  }, [param1, param2, allowParam2]);

  const unusedRecipeSuggestions = suggestedNames
    .filter(
      (suggestion) =>
        !existingNames.some(
          (existing) => existing.toLowerCase() === suggestion.toLowerCase(),
        ),
    )
    .slice(0, 3);

  const handleFormSubmit = (formValues: RecipeFormValues) => {
    const trimmedName = String(formValues.name ?? name).trim();
    const p1Trim = allowParam1 ? String(formValues.param1 ?? param1).trim() : "";
    const p2Trim = allowParam2 ? String(formValues.param2 ?? param2).trim() : "";

    const params: string[] = [];
    if (p1Trim.length > 0) params.push(p1Trim);
    if (p2Trim.length > 0) params.push(p2Trim);

    onConfirm({
      name: trimmedName,
      params,
      returnsValue: allowReturn && Boolean(formValues.returnsValue ?? returnsValue),
    });
  };

  return (
    <Form<RecipeFormValues>
      actionsRef={formActionsRef}
      validationMode="onSubmit"
      onFormSubmit={handleFormSubmit}
      className="space-y-4"
    >
      <Field.Root
        name="name"
        validate={(value) =>
          validateChefIdentifier(String(value ?? ""), existingNames, "recipe")
        }
        className="space-y-2"
      >
        <div className="space-y-0.5">
          <Field.Label className="block text-xs font-mono text-zinc-200">
            Recipe Name
          </Field.Label>
          <Field.Description className="text-[11px] text-zinc-300">
            Use letters, numbers, or underscores with no spaces.
          </Field.Description>
        </div>

        <Field.Control
          type="text"
          value={name}
          onValueChange={setName}
          autoFocus
          maxLength={24}
          placeholder={
            suggestedNames[0] ? `e.g. ${suggestedNames[0]}` : "e.g. makeToast"
          }
          className={INPUT_CONTROL_CLASS}
        />

        <Field.Error className="text-xs text-amber-300 font-medium" />

        {unusedRecipeSuggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] font-mono text-zinc-300">Ideas:</span>
            {unusedRecipeSuggestions.map((suggestion) => (
              <Button
                key={suggestion}
                type="button"
                onClick={() => setName(suggestion)}
                className="min-h-[44px] sm:min-h-[28px] px-2.5 py-1 rounded-md border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 hover:border-emerald-500/60 text-xs font-mono text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {suggestion}
              </Button>
            ))}
          </div>
        )}
      </Field.Root>

      {allowParam1 && (
        <Field.Root
          name="param1"
          validate={(value, formValues) => {
            const p1Trim = String(value ?? "").trim();
            const recipeName = String(formValues.name ?? "").trim();
            const ret = allowReturn && Boolean(formValues.returnsValue);

            if (ret && p1Trim.length === 0) {
              return "Functions that return a number need at least Input 1 (for example 'count' or 'plates').";
            }

            if (p1Trim.length > 0) {
              return validateChefIdentifier(p1Trim, [recipeName], "input");
            }

            return null;
          }}
          className="space-y-2 pt-2 border-t border-zinc-800/80"
        >
          <Field.Label className="block text-xs font-mono text-zinc-200">
            Input 1 Parameter {returnsValue ? "(required)" : "(optional)"}
          </Field.Label>

          <Field.Control
            type="text"
            value={param1}
            onValueChange={setParam1}
            maxLength={24}
            placeholder="e.g. filling, layers, count"
            className={PARAM_CONTROL_CLASS}
          />

          <Field.Error className="text-xs text-amber-300 font-medium" />

          <div className="flex flex-wrap gap-1.5">
            {PARAM_1_SUGGESTIONS.map((suggestion) => (
              <Button
                key={suggestion}
                type="button"
                onClick={() => setParam1(suggestion)}
                className="min-h-[44px] sm:min-h-[26px] px-2 py-0.5 rounded border border-zinc-700 bg-zinc-800/80 hover:border-purple-400/60 text-[11px] font-mono text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </Field.Root>
      )}

      {allowParam2 && (
        <Field.Root
          name="param2"
          validate={(value, formValues) => {
            const p2Trim = String(value ?? "").trim();
            const p1Trim = String(formValues.param1 ?? "").trim();
            const recipeName = String(formValues.name ?? "").trim();

            if (p2Trim.length > 0 && p1Trim.length === 0) {
              return "Fill in Input 1 before adding Input 2.";
            }

            if (p2Trim.length > 0) {
              return validateChefIdentifier(
                p2Trim,
                [recipeName, p1Trim],
                "second input",
              );
            }

            return null;
          }}
          className="space-y-2 pt-2 border-t border-zinc-800/80"
        >
          <Field.Label className="block text-xs font-mono text-zinc-200">
            Input 2 Parameter (optional)
          </Field.Label>

          <Field.Control
            type="text"
            value={param2}
            onValueChange={setParam2}
            maxLength={24}
            placeholder="e.g. topping, salads, price"
            className={PARAM_CONTROL_CLASS}
          />

          <Field.Error className="text-xs text-amber-300 font-medium" />

          <div className="flex flex-wrap gap-1.5">
            {PARAM_2_SUGGESTIONS.map((suggestion) => (
              <Button
                key={suggestion}
                type="button"
                onClick={() => setParam2(suggestion)}
                className="min-h-[44px] sm:min-h-[26px] px-2 py-0.5 rounded border border-zinc-700 bg-zinc-800/80 hover:border-purple-400/60 text-[11px] font-mono text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </Field.Root>
      )}

      {allowReturn && (
        <Field.Root
          name="returnsValue"
          className="pt-2 border-t border-zinc-800/80"
        >
          <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-700 bg-zinc-950/70 px-3 py-2.5">
            <div className="space-y-0.5">
              <Field.Label className="text-xs font-mono font-semibold text-zinc-100 block cursor-pointer">
                Returns a number
              </Field.Label>
              <Field.Description className="text-[11px] text-zinc-300">
                Use when this function calculates a coin bill and ends with
                return.
              </Field.Description>
            </div>

            <Switch.Root
              checked={returnsValue}
              onCheckedChange={setReturnsValue}
              className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 bg-zinc-800 ring-1 ring-zinc-600 transition-colors motion-reduce:transition-none data-[checked]:bg-emerald-500 data-[checked]:ring-emerald-400 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
            >
              <Switch.Thumb className="block size-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none translate-x-0 data-[checked]:translate-x-5" />
            </Switch.Root>
          </div>
        </Field.Root>
      )}

      <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2.5">
        <Dialog.Close
          type="button"
          className="min-h-[44px] sm:min-h-[34px] px-4 py-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          Cancel
        </Dialog.Close>
        <Button
          type="submit"
          className="min-h-[44px] sm:min-h-[34px] px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          Create Recipe
        </Button>
      </div>
    </Form>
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
