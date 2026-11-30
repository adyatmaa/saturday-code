import React, { useEffect, useRef } from "react";
import * as Blockly from "blockly";
import { javascriptGenerator } from "blockly/javascript";

interface BlocklyWorkspaceProps {
  onCodeChange?: (code: string) => void;
}

export const BlocklyWorkspace: React.FC<BlocklyWorkspaceProps> = ({
  onCodeChange,
}) => {
  const blocklyDiv = useRef<HTMLDivElement>(null);
  const primaryWorkspace = useRef<Blockly.WorkspaceSvg | null>(null);

  useEffect(() => {
    if (!blocklyDiv.current) return;

    // 1. Definisikan Toolbox (kategori & jenis blok)
    const toolbox: Blockly.utils.toolbox.ToolboxDefinition = {
      kind: "categoryToolbox",
      contents: [
        {
          kind: "category",
          name: "Logic",
          colour: "#5b80a5",
          contents: [
            { kind: "block", type: "controls_if" },
            { kind: "block", type: "logic_compare" },
            { kind: "block", type: "logic_operation" },
            { kind: "block", type: "logic_boolean" },
          ],
        },
        {
          kind: "category",
          name: "Loops",
          colour: "#5ba55b",
          contents: [
            { kind: "block", type: "controls_repeat_ext" },
            { kind: "block", type: "controls_whileUntil" },
          ],
        },
        {
          kind: "category",
          name: "Math",
          colour: "#5b67a5",
          contents: [
            {
              kind: "block",
              type: "math_number",
              fields: {
                NUM: 5,
              },
            },
            { kind: "block", type: "math_arithmetic" },
          ],
        },
        {
          kind: "category",
          name: "Text",
          colour: "#5ba58c",
          contents: [
            { kind: "block", type: "text" },
            { kind: "block", type: "text_print" },
          ],
        },
      ],
    };

    // 2. Inject Blockly ke elemen DIV
    primaryWorkspace.current = Blockly.inject(blocklyDiv.current, {
      toolbox: toolbox,
      grid: {
        spacing: 20,
        length: 3,
        colour: "#ccc",
        snap: true,
      },
      trashcan: true,
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1.0,
        maxScale: 3,
        minScale: 0.3,
        scaleSpeed: 1.2,
      },
    });

    // 3. Listener saat ada perubahan pada susunan blok
    const handleWorkspaceChange = () => {
      if (primaryWorkspace.current) {
        // Generate kode JavaScript dari blok
        const code = javascriptGenerator.workspaceToCode(
          primaryWorkspace.current,
        );
        if (onCodeChange) {
          onCodeChange(code);
        }
      }
    };

    primaryWorkspace.current.addChangeListener(handleWorkspaceChange);

    // 4. Cleanup saat komponen unmount
    return () => {
      if (primaryWorkspace.current) {
        primaryWorkspace.current.dispose();
      }
    };
  }, [onCodeChange]);

  return (
    <div
      ref={blocklyDiv}
      className="w-full h-full min-h-[500px] border border-zinc-800 rounded-lg overflow-hidden"
    />
  );
};
