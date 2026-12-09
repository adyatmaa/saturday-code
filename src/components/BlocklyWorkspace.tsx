import React, { useEffect, useImperativeHandle, useRef } from "react";
import * as Blockly from "blockly";
import { javascriptGenerator } from "blockly/javascript";
import {
  PLAYGROUND_DARK_THEME,
  PLAYGROUND_TOOLBOX,
} from "@/lib/playground/blocks";

export interface BlocklyWorkspaceHandle {
  clear: () => void;
}

interface BlocklyWorkspaceProps {
  onCodeChange?: (code: string) => void;
  onBlockCountChange?: (count: number) => void;
  workspaceRef?: React.Ref<BlocklyWorkspaceHandle>;
}

const countUserBlocks = (workspace: Blockly.WorkspaceSvg): number =>
  workspace.getAllBlocks(false).filter((block) => !block.isShadow()).length;

export const BlocklyWorkspace: React.FC<BlocklyWorkspaceProps> = ({
  onCodeChange,
  onBlockCountChange,
  workspaceRef,
}) => {
  const blocklyDiv = useRef<HTMLDivElement | null>(null);
  const primaryWorkspace = useRef<Blockly.WorkspaceSvg | null>(null);
  const onCodeChangeRef = useRef(onCodeChange);
  const onBlockCountChangeRef = useRef(onBlockCountChange);

  useEffect(() => {
    onCodeChangeRef.current = onCodeChange;
  }, [onCodeChange]);

  useEffect(() => {
    onBlockCountChangeRef.current = onBlockCountChange;
  }, [onBlockCountChange]);

  useImperativeHandle(
    workspaceRef,
    () => ({
      clear: () => {
        primaryWorkspace.current?.clear();
      },
    }),
    [],
  );

  useEffect(() => {
    const container = blocklyDiv.current;
    if (!container) return;

    const workspace = Blockly.inject(container, {
      toolbox: PLAYGROUND_TOOLBOX,
      theme: PLAYGROUND_DARK_THEME,
      renderer: "zelos",
      grid: {
        spacing: 24,
        length: 3,
        colour: "#27272a",
        snap: true,
      },
      trashcan: true,
      zoom: {
        controls: true,
        wheel: true,
        startScale: 0.95,
        maxScale: 2.5,
        minScale: 0.4,
        scaleSpeed: 1.15,
      },
    });

    primaryWorkspace.current = workspace;

    const handleWorkspaceChange = () => {
      const code = javascriptGenerator.workspaceToCode(workspace);
      onCodeChangeRef.current?.(code);
      onBlockCountChangeRef.current?.(countUserBlocks(workspace));
    };

    workspace.addChangeListener(handleWorkspaceChange);

    const resizeObserver = new ResizeObserver(() => {
      Blockly.svgResize(workspace);
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      workspace.removeChangeListener(handleWorkspaceChange);
      workspace.dispose();
      primaryWorkspace.current = null;
    };
  }, []);

  return (
    <div
      ref={blocklyDiv}
      className="relative isolate z-0 flex-1 w-full min-h-[490px]"
      aria-label="JavaScript Playground Blockly Workspace"
    />
  );
};
