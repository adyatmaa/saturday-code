import React, { useEffect, useImperativeHandle, useRef } from "react";
import * as Blockly from "blockly";
import { javascriptGenerator } from "blockly/javascript";
import {
  getSorterToolbox,
  registerSorterBlocks,
  SORTER_DARK_THEME,
} from "@/lib/sorter/blocks";
import {
  loadSorterLevelProgress,
  saveSorterLevelWorkspace,
} from "@/lib/sorter/storage";
import { Blocks, Trash2 } from "lucide-react";

export interface SorterEditorHandle {
  getCode: () => string;
  getSerializedState: () => Record<string, unknown> | undefined;
  getBlockCount: () => number;
  clear: () => void;
}

interface SorterEditorProps {
  level: number;
  blockCount: number;
  onBlockCountChange: (count: number) => void;
  onClear: () => void;
  editorRef: React.Ref<SorterEditorHandle>;
}

const countUserBlocks = (workspace: Blockly.WorkspaceSvg): number =>
  workspace.getAllBlocks(false).filter((block) => !block.isShadow()).length;

const loadWorkspaceForLevel = (
  workspace: Blockly.WorkspaceSvg,
  targetLevel: number,
  isLoadingRef: React.RefObject<boolean>,
) => {
  isLoadingRef.current = true;
  try {
    workspace.clear();
    const saved = loadSorterLevelProgress(targetLevel);
    if (saved?.workspace) {
      Blockly.serialization.workspaces.load(saved.workspace, workspace);
    }
  } catch {
    workspace.clear();
  } finally {
    isLoadingRef.current = false;
  }
};

export const SorterEditor: React.FC<SorterEditorProps> = ({
  level,
  blockCount,
  onBlockCountChange,
  onClear,
  editorRef,
}) => {
  const blocklyDivRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const levelRef = useRef<number>(level);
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
        return countUserBlocks(workspaceRef.current);
      },
      clear: () => {
        workspaceRef.current?.clear();
      },
    }),
    [],
  );

  useEffect(() => {
    if (!blocklyDivRef.current) return;

    registerSorterBlocks();

    const workspace = Blockly.inject(blocklyDivRef.current, {
      toolbox: getSorterToolbox(levelRef.current),
      theme: SORTER_DARK_THEME,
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
    loadWorkspaceForLevel(
      workspace,
      levelRef.current,
      isLoadingWorkspaceRef,
    );

    const handleWorkspaceChange = (event: Blockly.Events.Abstract) => {
      const count = countUserBlocks(workspace);
      onBlockCountChangeRef.current(count);

      if (event.isUiEvent || isLoadingWorkspaceRef.current) return;

      const serialized = Blockly.serialization.workspaces.save(workspace);
      const code = javascriptGenerator.workspaceToCode(workspace).trim();
      saveSorterLevelWorkspace(levelRef.current, serialized, code, count);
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
    const workspace = workspaceRef.current;
    if (workspace) {
      workspace.updateToolbox(getSorterToolbox(level));
      loadWorkspaceForLevel(workspace, level, isLoadingWorkspaceRef);
    }
  }, [level]);

  return (
    <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col min-h-[540px]">
      <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-300">
          <Blocks className="size-3.5 text-emerald-400" aria-hidden="true" />
          <span>sorter_solution.blocks</span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-400">
            {blockCount} {blockCount === 1 ? "block" : "blocks"}
          </span>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Trash2 className="size-3" aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      <div
        ref={blocklyDivRef}
        className="flex-1 w-full min-h-[490px]"
        aria-label="Conveyor Sorter Blockly Workspace"
      />
    </div>
  );
};
