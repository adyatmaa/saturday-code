import React, { useEffect, useImperativeHandle, useRef } from "react";
import * as Blockly from "blockly";
import { javascriptGenerator } from "blockly/javascript";
import {
  getMazeToolbox,
  MAZE_DARK_THEME,
  registerMazeBlocks,
} from "@/lib/maze/blocks";
import {
  loadMazeLevelProgress,
  saveMazeLevelWorkspace,
} from "@/lib/maze/storage";
import { Blocks, Trash2 } from "lucide-react";

export interface MazeEditorHandle {
  getCode: () => string;
  getSerializedState: () => Record<string, unknown> | undefined;
  getBlockCount: () => number;
  clear: () => void;
}

interface MazeEditorProps {
  level: number;
  maxBlocks: number | null;
  blockCount: number;
  onBlockCountChange: (count: number) => void;
  onClear: () => void;
  editorRef: React.Ref<MazeEditorHandle>;
}

const loadWorkspaceForLevel = (
  workspace: Blockly.WorkspaceSvg,
  targetLevel: number,
  isLoadingRef: React.RefObject<boolean>,
) => {
  isLoadingRef.current = true;
  try {
    workspace.clear();
    const saved = loadMazeLevelProgress(targetLevel);
    if (saved?.workspace) {
      Blockly.serialization.workspaces.load(saved.workspace, workspace);
    }
  } catch {
    workspace.clear();
  } finally {
    isLoadingRef.current = false;
  }
};

export const MazeEditor: React.FC<MazeEditorProps> = ({
  level,
  maxBlocks,
  blockCount,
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

  useEffect(() => {
    onBlockCountChangeRef.current = onBlockCountChange;
  }, [onBlockCountChange]);

  useImperativeHandle(
    editorRef,
    () => ({
      getCode: () => {
        if (!workspaceRef.current) return "";
        return javascriptGenerator
          .workspaceToCode(workspaceRef.current)
          .trim();
      },
      getSerializedState: () => {
        if (!workspaceRef.current) return undefined;
        return Blockly.serialization.workspaces.save(workspaceRef.current);
      },
      getBlockCount: () => {
        if (!workspaceRef.current) return 0;
        return workspaceRef.current.getAllBlocks(false).length;
      },
      clear: () => {
        workspaceRef.current?.clear();
      },
    }),
    [],
  );

  // Initialize Blockly workspace once on mount
  useEffect(() => {
    if (!blocklyDivRef.current) return;

    registerMazeBlocks();

    const workspace = Blockly.inject(blocklyDivRef.current, {
      toolbox: getMazeToolbox(levelRef.current),
      theme: MAZE_DARK_THEME,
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
        startScale: 0.95,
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
    workspace.options.maxBlocks = Infinity;
    loadWorkspaceForLevel(
      workspace,
      levelRef.current,
      isLoadingWorkspaceRef,
    );
    workspace.options.maxBlocks = maxBlocksRef.current ?? Infinity;
    workspace.updateToolbox(getMazeToolbox(levelRef.current));

    const handleWorkspaceChange = (event: Blockly.Events.Abstract) => {
      const count = workspace.getAllBlocks(false).length;
      onBlockCountChangeRef.current(count);

      if (event.isUiEvent || isLoadingWorkspaceRef.current) return;

      const serialized = Blockly.serialization.workspaces.save(workspace);
      const code = javascriptGenerator.workspaceToCode(workspace).trim();
      saveMazeLevelWorkspace(levelRef.current, serialized, code, count);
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

  // Load saved workspace and enforce level block limit when switching levels
  useEffect(() => {
    levelRef.current = level;
    maxBlocksRef.current = maxBlocks;
    const workspace = workspaceRef.current;
    if (workspace) {
      workspace.options.maxBlocks = Infinity;
      loadWorkspaceForLevel(workspace, level, isLoadingWorkspaceRef);
      workspace.options.maxBlocks = maxBlocks ?? Infinity;
      workspace.updateToolbox(getMazeToolbox(level));
    }
  }, [level, maxBlocks]);

  const isOverLimit = maxBlocks !== null && blockCount > maxBlocks;
  const isAtLimit = maxBlocks !== null && blockCount === maxBlocks;

  return (
    <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col min-h-[520px]">
      <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-300 min-w-0">
          <Blocks className="size-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span className="truncate">maze_solution.blocks</span>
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
            <span className="text-zinc-400">
              {blockCount} {blockCount === 1 ? "block" : "blocks"}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Trash2 className="size-3" aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      <div
        ref={blocklyDivRef}
        className="relative isolate z-0 flex-1 w-full min-h-[470px]"
        aria-label="Blockly Workspace"
      />
    </div>
  );
};
