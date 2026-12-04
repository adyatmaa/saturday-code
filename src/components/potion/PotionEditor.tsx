import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import * as Blockly from "blockly";
import {
  buildPotionVariablesFlyout,
  getPotionToolbox,
  POTION_DARK_THEME,
  potionGenerator,
  registerPotionBlocks,
} from "@/lib/potion/blocks";
import {
  loadPotionLevelProgress,
  savePotionLevelWorkspace,
} from "@/lib/potion/storage";
import { Blocks, Plus, Trash2 } from "lucide-react";
import { VariablePromptModal } from "./VariablePromptModal";

export interface PotionEditorHandle {
  getCode: () => string;
  getSerializedState: () => Record<string, unknown> | undefined;
  getBlockCount: () => number;
  clear: () => void;
}

interface PotionEditorProps {
  level: number;
  blockCount: number;
  onBlockCountChange: (count: number) => void;
  onVariablesChange: (names: string[]) => void;
  onClear: () => void;
  editorRef: React.Ref<PotionEditorHandle>;
}

interface PromptState {
  open: boolean;
  key: number;
  mode: "create" | "rename";
  initialValue: string;
  existingNames: string[];
  source: "modal" | "blockly";
}

const countUserBlocks = (workspace: Blockly.WorkspaceSvg): number =>
  workspace.getAllBlocks(false).filter((block) => !block.isShadow()).length;

const getWorkspaceVarNames = (workspace: Blockly.WorkspaceSvg): string[] =>
  workspace
    .getVariableMap()
    .getAllVariables()
    .map((variable) => variable.getName());

const loadWorkspaceForLevel = (
  workspace: Blockly.WorkspaceSvg,
  targetLevel: number,
  isLoadingRef: React.RefObject<boolean>,
) => {
  isLoadingRef.current = true;
  try {
    workspace.clear();
    const saved = loadPotionLevelProgress(targetLevel);
    if (saved?.workspace) {
      Blockly.serialization.workspaces.load(saved.workspace, workspace);
    }
  } catch {
    workspace.clear();
  } finally {
    isLoadingRef.current = false;
  }
};

const selectVariablesCategory = (workspace: Blockly.WorkspaceSvg) => {
  const toolbox = workspace.getToolbox();
  if (toolbox && "selectItemByPosition" in toolbox) {
    (toolbox as Blockly.Toolbox).selectItemByPosition(0);
  }
  workspace.refreshToolboxSelection();
};

export const PotionEditor: React.FC<PotionEditorProps> = ({
  level,
  blockCount,
  onBlockCountChange,
  onVariablesChange,
  onClear,
  editorRef,
}) => {
  const blocklyDivRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const levelRef = useRef<number>(level);
  const onBlockCountChangeRef = useRef(onBlockCountChange);
  const onVariablesChangeRef = useRef(onVariablesChange);
  const isLoadingWorkspaceRef = useRef<boolean>(false);
  const blocklyCallbackRef = useRef<((value: string | null) => void) | null>(
    null,
  );
  const promptCounterRef = useRef<number>(0);

  const [promptState, setPromptState] = useState<PromptState>({
    open: false,
    key: 0,
    mode: "create",
    initialValue: "",
    existingNames: [],
    source: "modal",
  });

  useEffect(() => {
    onBlockCountChangeRef.current = onBlockCountChange;
    onVariablesChangeRef.current = onVariablesChange;
  }, [onBlockCountChange, onVariablesChange]);

  const openCreatePrompt = () => {
    const workspace = workspaceRef.current;
    const existingNames = workspace ? getWorkspaceVarNames(workspace) : [];
    blocklyCallbackRef.current = null;
    promptCounterRef.current += 1;
    setPromptState({
      open: true,
      key: promptCounterRef.current,
      mode: "create",
      initialValue: "",
      existingNames,
      source: "modal",
    });
  };

  useImperativeHandle(
    editorRef,
    () => ({
      getCode: () => {
        if (!workspaceRef.current) return "";
        return potionGenerator.workspaceToCode(workspaceRef.current).trim();
      },
      getSerializedState: () => {
        if (!workspaceRef.current) return undefined;
        return Blockly.serialization.workspaces.save(workspaceRef.current);
      },
      getBlockCount: () => {
        if (!workspaceRef.current) return 0;
        return countUserBlocks(workspaceRef.current);
      },
      clear: () => {
        const workspace = workspaceRef.current;
        if (!workspace) return;
        workspace.clear();
        onVariablesChangeRef.current(getWorkspaceVarNames(workspace));
        onBlockCountChangeRef.current(countUserBlocks(workspace));
        workspace.refreshToolboxSelection();
      },
    }),
    [],
  );

  useEffect(() => {
    if (!blocklyDivRef.current) return;

    registerPotionBlocks();

    const workspace = Blockly.inject(blocklyDivRef.current, {
      toolbox: getPotionToolbox(levelRef.current),
      theme: POTION_DARK_THEME,
      renderer: "zelos",
      trashcan: true,
      grid: {
        spacing: 20,
        length: 2,
        colour: "#27272a",
        snap: true,
      },
      zoom: {
        controls: true,
        wheel: false,
        startScale: 0.9,
        maxScale: 1.5,
        minScale: 0.6,
        scaleSpeed: 1.1,
      },
      move: {
        scrollbars: true,
        drag: true,
        wheel: true,
      },
    });

    workspaceRef.current = workspace;

    workspace.registerToolboxCategoryCallback("POTION_VARIABLES", (ws) =>
      buildPotionVariablesFlyout(ws, levelRef.current),
    );
    workspace.registerButtonCallback("CREATE_POTION_VARIABLE", () => {
      const existingNames = getWorkspaceVarNames(workspace);
      blocklyCallbackRef.current = null;
      promptCounterRef.current += 1;
      setPromptState({
        open: true,
        key: promptCounterRef.current,
        mode: "create",
        initialValue: "",
        existingNames,
        source: "modal",
      });
    });

    Blockly.dialog.setPrompt((message, defaultValue, callback) => {
      const existingNames = getWorkspaceVarNames(workspace);
      const isRename = /rename/i.test(message);
      blocklyCallbackRef.current = callback;
      promptCounterRef.current += 1;
      setPromptState({
        open: true,
        key: promptCounterRef.current,
        mode: isRename ? "rename" : "create",
        initialValue: defaultValue || "",
        existingNames,
        source: "blockly",
      });
    });

    loadWorkspaceForLevel(
      workspace,
      levelRef.current,
      isLoadingWorkspaceRef,
    );
    onVariablesChangeRef.current(getWorkspaceVarNames(workspace));
    onBlockCountChangeRef.current(countUserBlocks(workspace));

    const handleWorkspaceChange = (event: Blockly.Events.Abstract) => {
      const count = countUserBlocks(workspace);
      onBlockCountChangeRef.current(count);
      onVariablesChangeRef.current(getWorkspaceVarNames(workspace));

      if (event.isUiEvent || isLoadingWorkspaceRef.current) return;

      const serialized = Blockly.serialization.workspaces.save(workspace);
      const code = potionGenerator.workspaceToCode(workspace).trim();
      savePotionLevelWorkspace(levelRef.current, serialized, code, count);
    };

    workspace.addChangeListener(handleWorkspaceChange);

    const resizeObserver = new ResizeObserver(() => {
      Blockly.svgResize(workspace);
    });
    resizeObserver.observe(blocklyDivRef.current);

    return () => {
      Blockly.dialog.setPrompt((message, defaultValue, callback) => {
        callback(window.prompt(message, defaultValue));
      });
      resizeObserver.disconnect();
      workspace.removeChangeListener(handleWorkspaceChange);
      workspace.dispose();
      workspaceRef.current = null;
    };
  }, []);

  // Update progressive toolbox and load saved blocks when switching levels
  useEffect(() => {
    levelRef.current = level;
    const workspace = workspaceRef.current;
    if (workspace) {
      workspace.updateToolbox(getPotionToolbox(level));
      loadWorkspaceForLevel(workspace, level, isLoadingWorkspaceRef);
      onVariablesChangeRef.current(getWorkspaceVarNames(workspace));
      onBlockCountChangeRef.current(countUserBlocks(workspace));
      workspace.refreshToolboxSelection();
    }
  }, [level]);

  const handleModalConfirm = (name: string) => {
    const workspace = workspaceRef.current;
    const callback = blocklyCallbackRef.current;
    blocklyCallbackRef.current = null;

    setPromptState((prev) => ({ ...prev, open: false }));

    if (promptState.source === "blockly" && callback) {
      callback(name);
      if (workspace) {
        onVariablesChangeRef.current(getWorkspaceVarNames(workspace));
        workspace.refreshToolboxSelection();
      }
      return;
    }

    if (workspace) {
      workspace.getVariableMap().createVariable(name);
      onVariablesChangeRef.current(getWorkspaceVarNames(workspace));
      selectVariablesCategory(workspace);
    }
  };

  const handleModalCancel = () => {
    const callback = blocklyCallbackRef.current;
    blocklyCallbackRef.current = null;
    setPromptState((prev) => ({ ...prev, open: false }));
    if (promptState.source === "blockly" && callback) {
      callback(null);
    }
  };

  return (
    <>
      <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col min-h-[540px]">
        <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 text-zinc-300">
            <Blocks
              className="size-3.5 text-emerald-400"
              aria-hidden="true"
            />
            <span>potion_solution.blocks</span>
            <span className="text-zinc-500">|</span>
            <span className="text-zinc-300">
              {blockCount} {blockCount === 1 ? "block" : "blocks"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCreatePrompt}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded bg-amber-500/20 border border-amber-400/50 hover:bg-amber-500/30 text-amber-200 font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>New Variable</span>
            </button>

            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Trash2 className="size-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <div
          ref={blocklyDivRef}
          className="relative isolate z-0 flex-1 w-full min-h-[490px]"
          aria-label="Potion Lab Blockly Workspace"
        />
      </div>

      <VariablePromptModal
        open={promptState.open}
        promptKey={promptState.key}
        mode={promptState.mode}
        initialValue={promptState.initialValue}
        existingNames={promptState.existingNames}
        onConfirm={handleModalConfirm}
        onCancel={handleModalCancel}
      />
    </>
  );
};
