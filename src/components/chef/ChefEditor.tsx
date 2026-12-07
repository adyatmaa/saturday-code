import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import * as Blockly from "blockly";
import {
  buildChefRecipesFlyout,
  CHEF_DARK_THEME,
  generateChefCode,
  getChefToolbox,
  getWorkspaceRecipes,
  registerChefBlocks,
} from "@/lib/chef/blocks";
import {
  loadChefLevelProgress,
  saveChefLevelWorkspace,
} from "@/lib/chef/storage";
import { Blocks, Plus, Trash2 } from "lucide-react";
import {
  RecipePromptModal,
  type NewRecipeConfig,
} from "./RecipePromptModal";

export interface ChefEditorHandle {
  getCode: () => string;
  getSerializedState: () => Record<string, unknown> | undefined;
  getBlockCount: () => number;
  clear: () => void;
}

interface ChefEditorProps {
  level: number;
  maxBlocks: number | null;
  blockCount: number;
  suggestedNames: string[];
  onBlockCountChange: (count: number) => void;
  onClear: () => void;
  editorRef: React.Ref<ChefEditorHandle>;
}

const countUserBlocks = (workspace: Blockly.WorkspaceSvg): number =>
  workspace.getAllBlocks(false).filter((block) => !block.isShadow()).length;

const selectRecipesCategory = (workspace: Blockly.WorkspaceSvg) => {
  const toolbox = workspace.getToolbox();
  if (toolbox && "selectItemByPosition" in toolbox) {
    (toolbox as Blockly.Toolbox).selectItemByPosition(0);
  }
  workspace.refreshToolboxSelection();
};

const loadWorkspaceForLevel = (
  workspace: Blockly.WorkspaceSvg,
  targetLevel: number,
  isLoadingRef: React.RefObject<boolean>,
) => {
  isLoadingRef.current = true;
  try {
    workspace.clear();
    const saved = loadChefLevelProgress(targetLevel);
    if (saved?.workspace) {
      Blockly.serialization.workspaces.load(saved.workspace, workspace);
    }
  } catch {
    workspace.clear();
  } finally {
    isLoadingRef.current = false;
  }
};

export const ChefEditor: React.FC<ChefEditorProps> = ({
  level,
  maxBlocks,
  blockCount,
  suggestedNames,
  onBlockCountChange,
  onClear,
  editorRef,
}) => {
  const blocklyDivRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const levelRef = useRef<number>(level);
  const maxBlocksRef = useRef<number | null>(maxBlocks);
  const onBlockCountChangeRef = useRef(onBlockCountChange);
  const isLoadingWorkspaceRef = useRef<boolean>(false);
  const promptCounterRef = useRef<number>(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [promptKey, setPromptKey] = useState(0);
  const [existingNames, setExistingNames] = useState<string[]>([]);

  useEffect(() => {
    onBlockCountChangeRef.current = onBlockCountChange;
  }, [onBlockCountChange]);

  const openCreateModal = () => {
    const workspace = workspaceRef.current;
    const names = workspace
      ? getWorkspaceRecipes(workspace).map((r) => r.name)
      : [];
    setExistingNames(names);
    promptCounterRef.current += 1;
    setPromptKey(promptCounterRef.current);
    setModalOpen(true);
  };

  useImperativeHandle(
    editorRef,
    () => ({
      getCode: () => {
        if (!workspaceRef.current) return "";
        return generateChefCode(workspaceRef.current);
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
        onBlockCountChangeRef.current(countUserBlocks(workspace));
        workspace.refreshToolboxSelection();
      },
    }),
    [],
  );

  useEffect(() => {
    if (!blocklyDivRef.current) return;

    registerChefBlocks();

    const workspace = Blockly.inject(blocklyDivRef.current, {
      toolbox: getChefToolbox(levelRef.current),
      theme: CHEF_DARK_THEME,
      renderer: "zelos",
      trashcan: true,
      maxBlocks: maxBlocksRef.current ?? Infinity,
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

    workspace.registerToolboxCategoryCallback("CHEF_RECIPES", (ws) =>
      buildChefRecipesFlyout(ws, levelRef.current),
    );
    workspace.registerButtonCallback("CREATE_CHEF_RECIPE", () => {
      const names = getWorkspaceRecipes(workspace).map((r) => r.name);
      setExistingNames(names);
      promptCounterRef.current += 1;
      setPromptKey(promptCounterRef.current);
      setModalOpen(true);
    });

    workspace.options.maxBlocks = Infinity;
    loadWorkspaceForLevel(
      workspace,
      levelRef.current,
      isLoadingWorkspaceRef,
    );
    workspace.options.maxBlocks = maxBlocksRef.current ?? Infinity;
    onBlockCountChangeRef.current(countUserBlocks(workspace));

    const handleWorkspaceChange = (event: Blockly.Events.Abstract) => {
      const count = countUserBlocks(workspace);
      onBlockCountChangeRef.current(count);

      if (event.isUiEvent || isLoadingWorkspaceRef.current) return;

      const serialized = Blockly.serialization.workspaces.save(workspace);
      const code = generateChefCode(workspace);
      saveChefLevelWorkspace(levelRef.current, serialized, code, count);
    };

    workspace.addChangeListener(handleWorkspaceChange);

    const resizeObserver = new ResizeObserver(() => {
      Blockly.svgResize(workspace);
    });
    resizeObserver.observe(blocklyDivRef.current);

    return () => {
      resizeObserver.disconnect();
      workspace.removeChangeListener(handleWorkspaceChange);
      workspace.dispose();
      workspaceRef.current = null;
    };
  }, []);

  // Update progressive toolbox and load saved blocks when switching levels
  useEffect(() => {
    levelRef.current = level;
    maxBlocksRef.current = maxBlocks;
    const workspace = workspaceRef.current;
    if (workspace) {
      workspace.options.maxBlocks = Infinity;
      workspace.updateToolbox(getChefToolbox(level));
      loadWorkspaceForLevel(workspace, level, isLoadingWorkspaceRef);
      workspace.options.maxBlocks = maxBlocks ?? Infinity;
      onBlockCountChangeRef.current(countUserBlocks(workspace));
      workspace.refreshToolboxSelection();
    }
  }, [level, maxBlocks]);

  const handleConfirmRecipe = ({
    name,
    params,
    returnsValue,
  }: NewRecipeConfig) => {
    setModalOpen(false);
    const workspace = workspaceRef.current;
    if (!workspace) return;

    const defType = returnsValue
      ? params.length >= 2
        ? "chef_def_ret_2"
        : "chef_def_ret_1"
      : params.length === 0
        ? "chef_def_0"
        : params.length === 1
          ? "chef_def_1"
          : "chef_def_2";

    const existingCount = getWorkspaceRecipes(workspace).length;
    const block = workspace.newBlock(defType) as Blockly.BlockSvg;
    block.setFieldValue(name, "NAME");
    if (params[0]) block.setFieldValue(params[0], "P1");
    if (params[1]) block.setFieldValue(params[1], "P2");

    block.initSvg();
    block.render();
    block.moveBy(30, 30 + existingCount * 140);

    onBlockCountChangeRef.current(countUserBlocks(workspace));
    selectRecipesCategory(workspace);
  };

  const isOverLimit = maxBlocks !== null && blockCount > maxBlocks;
  const isAtLimit = maxBlocks !== null && blockCount === maxBlocks;

  return (
    <>
      <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col min-h-[540px]">
        <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 text-zinc-300 min-w-0">
            <Blocks
              className="size-3.5 text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">chef_solution.blocks</span>
            <span className="text-zinc-500">|</span>
            {maxBlocks !== null ? (
              <div className="flex items-center gap-2">
                <span
                  className={
                    isOverLimit
                      ? "text-amber-300 font-semibold"
                      : isAtLimit
                        ? "text-emerald-400 font-semibold"
                        : "text-zinc-300"
                  }
                >
                  {blockCount} / {maxBlocks} blocks
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700/70 text-[10px] text-zinc-300">
                  {Math.max(0, maxBlocks - blockCount)} left
                </span>
              </div>
            ) : (
              <span className="text-zinc-300">
                {blockCount} {blockCount === 1 ? "block" : "blocks"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded bg-purple-500/20 border border-purple-400/50 hover:bg-purple-500/30 text-purple-200 font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>New Recipe</span>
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
          aria-label="Robot Chef Kitchen Blockly Workspace"
        />
      </div>

      <RecipePromptModal
        open={modalOpen}
        promptKey={promptKey}
        level={level}
        existingNames={existingNames}
        suggestedNames={suggestedNames}
        onConfirm={handleConfirmRecipe}
        onCancel={() => setModalOpen(false)}
      />
    </>
  );
};
