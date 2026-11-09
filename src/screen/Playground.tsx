import { BlocklyWorkspace } from "@/components/BlocklyWorkspace";
import { useState } from "react";

const Playground = () => {
  const [generatedCode, setGeneratedCode] = useState("");

  const handleRunCode = () => {
    try {
      // Menjalankan kode JavaScript yang dihasilkan secara langsung
      // Catatan: text_print di Blockly akan memanggil alert() secara default
      const run = new Function(generatedCode);
      run();
    } catch (error) {
      console.error("Execution error:", error);
    }
  };
  return (
    <div className="flex flex-col h-screen w-screen bg-zinc-950 text-white p-4 gap-4">
      <header className="flex justify-between items-center border-b border-zinc-800 pb-3">
        <h1 className="text-xl font-bold tracking-tight">CodeBlocks Studio</h1>
        <button
          onClick={handleRunCode}
          className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold px-4 py-2 rounded-md transition-colors"
        >
          Run Code
        </button>
      </header>

      <main className="flex flex-1 gap-4 overflow-hidden">
        {/* Workspace Blockly */}
        <div className="flex-1 relative">
          <BlocklyWorkspace onCodeChange={setGeneratedCode} />
        </div>

        {/* Output / Code Preview Panel */}
        <div className="w-80 bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex flex-col">
          <h2 className="text-sm font-mono text-zinc-400 mb-2 uppercase tracking-wider">
            Generated JavaScript
          </h2>
          <pre className="flex-1 bg-zinc-950 p-3 rounded font-mono text-xs text-emerald-400 overflow-auto border border-zinc-800">
            {generatedCode ||
              "// Drag blocks into workspace to see generated code"}
          </pre>
        </div>
      </main>
    </div>
  );
};

export default Playground;
