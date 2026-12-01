import React, { useEffect, useImperativeHandle, useRef } from "react";
import * as Blockly from "blockly";
import { javascriptGenerator } from "blockly/javascript";
import {
  MAZE_DARK_THEME,
  MAZE_TOOLBOX,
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
      toolbox: MAZE_TOOLBOX,
      theme: MAZE_DARK_THEME,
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
    loadWorkspaceForLevel(
      workspace,
      levelRef.current,
      isLoadingWorkspaceRef,
    );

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

  // Load saved workspace when switching levels
  useEffect(() => {
    levelRef.current = level;
    if (workspaceRef.current) {
      loadWorkspaceForLevel(
        workspaceRef.current,
        level,
        isLoadingWorkspaceRef,
      );
    }
  }, [level]);

  return (
    <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col min-h-[520px]">
      <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-300">
          <Blocks className="size-3.5 text-emerald-400" />
          <span>maze_solution.blocks</span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-400">
            {blockCount} {blockCount === 1 ? "block" : "blocks"}
          </span>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors cursor-pointer"
        >
          <Trash2 className="size-3" />
          <span>Clear</span>
        </button>
      </div>

      <div
        ref={blocklyDivRef}
        className="flex-1 w-full min-h-[470px]"
        aria-label="Blockly Workspace"
      />
    </div>
  );
};
