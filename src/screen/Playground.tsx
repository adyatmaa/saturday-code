import React, { useEffect, useRef, useState } from "react";
import { Button } from "@base-ui/react/button";
import {
  BlocklyWorkspace,
  type BlocklyWorkspaceHandle,
} from "@/components/BlocklyWorkspace";
import {
  AlertTriangle,
  Blocks,
  Check,
  Code2,
  Copy,
  Play,
  Terminal,
  Trash2,
} from "lucide-react";

const PLAYGROUND_TOPICS = ["Logic", "Loops", "Math", "Text"] as const;

export const Playground: React.FC = () => {
  const [generatedCode, setGeneratedCode] = useState("");
  const [blockCount, setBlockCount] = useState(0);
  const [outputLogs, setOutputLogs] = useState<string[]>([]);
  const [runError, setRunError] = useState<string | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const [copied, setCopied] = useState(false);

  const workspaceRef = useRef<BlocklyWorkspaceHandle | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleRunCode = () => {
    if (!generatedCode.trim()) {
      setRunError("Workspace is empty. Drag blocks onto the canvas before running.");
      setHasRun(false);
      return;
    }

    const logs: string[] = [];
    const sandboxWindow = {
      alert: (message: unknown) => {
        logs.push(String(message ?? ""));
      },
    };

    try {
      setRunError(null);
      const run = new Function("window", generatedCode);
      run(sandboxWindow);
      setOutputLogs(logs);
      setHasRun(true);
    } catch (error) {
      setOutputLogs(logs);
      setHasRun(true);
      setRunError(
        error instanceof Error
          ? error.message
          : "Failed to run generated JavaScript.",
      );
    }
  };

  const handleClearWorkspace = () => {
    workspaceRef.current?.clear();
    setGeneratedCode("");
    setBlockCount(0);
    setOutputLogs([]);
    setRunError(null);
    setHasRun(false);
  };

  const handleCopyCode = async () => {
    if (!generatedCode.trim() || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleClearLog = () => {
    setOutputLogs([]);
    setRunError(null);
    setHasRun(false);
  };

  return (
    <section className="bg-zinc-950 text-zinc-100 min-h-[calc(100vh-61px)] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Workbench Header */}
        <div className="border-b border-zinc-800 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex flex-wrap items-center gap-2 px-2.5 py-1 rounded-md border border-zinc-800 bg-zinc-900/90 text-xs font-mono text-zinc-300">
              <Terminal
                className="size-3.5 text-emerald-400"
                aria-hidden="true"
              />
              <span>Sandbox</span>
              <span className="text-zinc-500">/</span>
              <span className="text-emerald-400">Freeform Blockly</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              JavaScript Playground
            </h1>

            <p className="text-sm text-zinc-300 max-w-2xl">
              Snap Logic, Loops, Math, and Text blocks together, inspect the
              generated JavaScript, and run it right in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {PLAYGROUND_TOPICS.map((topic) => (
              <span
                key={topic}
                className="px-2.5 py-1 rounded-md border border-zinc-800 bg-zinc-900/80 text-xs font-mono text-zinc-300"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>

        {/* 12-Column Interactive Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Blockly Workspace Card */}
          <div className="lg:col-span-8 rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col min-h-[540px]">
            <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-2 text-zinc-300 min-w-0">
                <Blocks
                  className="size-3.5 text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">playground.blocks</span>
                <span className="text-zinc-500">|</span>
                <span className="text-zinc-300">
                  {blockCount} {blockCount === 1 ? "block" : "blocks"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={handleClearWorkspace}
                  disabled={blockCount === 0}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[32px] px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <Trash2 className="size-3" aria-hidden="true" />
                  <span>Clear</span>
                </Button>

                <Button
                  type="button"
                  onClick={handleRunCode}
                  disabled={!generatedCode.trim()}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[32px] px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  <Play className="size-3 fill-current" aria-hidden="true" />
                  <span>Run Code</span>
                </Button>
              </div>
            </div>

            <BlocklyWorkspace
              workspaceRef={workspaceRef}
              onCodeChange={setGeneratedCode}
              onBlockCountChange={setBlockCount}
            />
          </div>

          {/* Code & Console Column */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            {/* Generated JavaScript Card */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col flex-1 min-h-[260px]">
              <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-2 text-xs font-mono">
                <div className="flex items-center gap-2 text-zinc-200">
                  <Code2
                    className="size-3.5 text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="font-semibold">Generated JavaScript</h2>
                </div>

                <Button
                  type="button"
                  onClick={handleCopyCode}
                  disabled={!generatedCode.trim()}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  {copied ? (
                    <>
                      <Check
                        className="size-3 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </Button>
              </div>

              <div className="p-4 bg-zinc-950/75 flex-1 flex flex-col">
                <pre className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 font-mono text-xs overflow-auto leading-relaxed">
                  {generatedCode ? (
                    <code className="text-emerald-300">{generatedCode}</code>
                  ) : (
                    <code className="text-zinc-400">
                      {"// Drag blocks into the workspace to inspect generated JavaScript."}
                    </code>
                  )}
                </pre>
              </div>
            </div>

            {/* Console Output Card */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col min-h-[220px]">
              <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-2 text-xs font-mono">
                <div className="flex items-center gap-2 text-zinc-200">
                  <Terminal
                    className="size-3.5 text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="font-semibold">Console Output</h2>
                </div>

                <Button
                  type="button"
                  onClick={handleClearLog}
                  disabled={outputLogs.length === 0 && !runError && !hasRun}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span>Clear Log</span>
                </Button>
              </div>

              <div className="p-4 bg-zinc-950/75 flex-1 space-y-2 font-mono text-xs overflow-auto">
                {runError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-500/45 bg-rose-500/15 p-3 flex items-start gap-2 text-rose-200"
                  >
                    <AlertTriangle
                      className="size-4 text-rose-300 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{runError}</span>
                  </div>
                )}

                {outputLogs.length > 0 ? (
                  <ol className="space-y-1.5">
                    {outputLogs.map((entry, idx) => (
                      <li
                        key={`${idx}-${entry}`}
                        className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 flex items-start gap-2 text-zinc-100"
                      >
                        <span className="text-zinc-400 shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="break-words">{entry}</span>
                      </li>
                    ))}
                  </ol>
                ) : hasRun && !runError ? (
                  <p className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3 text-emerald-300 leading-relaxed">
                    Program ran with no printed output. Add a print block from
                    Text to log values here.
                  </p>
                ) : !runError ? (
                  <p className="text-zinc-300 leading-relaxed">
                    Click Run Code to execute your blocks. Print blocks display
                    their messages here.
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Playground;
