"use client";
import { useRouter } from "next/navigation";
import { useGeneration } from "@/hooks/useGeneration";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const STEP_NAMES = [
  "",
  "Analyzing components",
  "Synthesizing invention",
  "Creating omnibus claim",
  "Validating omnibus claim policy",
  "Writing specification",
  "Planning figures",
  "Crafting figure prompts",
  "Generating figures",
  "Integrating figures",
  "Final assembly & validation",
];

interface GenerationProgressProps {
  applicationId: string;
  onComplete?: () => void;
}

export function GenerationProgress({ applicationId, onComplete }: GenerationProgressProps) {
  const router = useRouter();
  const { status, isComplete, isError, progress } = useGeneration(applicationId);

  if (isComplete && onComplete) {
    onComplete();
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">
          {isComplete ? "Application Generated" : isError ? "Generation Failed" : "Generating Patent Application..."}
        </h2>
        <p className="text-slate-600">
          {isComplete
            ? "Your patent application is ready for review."
            : isError
            ? "An error occurred during generation."
            : "PatentForge is running the Slusky methodology pipeline..."}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">
            Step {status?.generation_step ?? 0} of {status?.total_steps ?? 10}
          </span>
          <span className="font-medium">{progress}%</span>
        </div>
        <Progress value={progress} className="h-3" />
        {status?.current_step_name && (
          <p className="text-sm text-slate-700 text-center mt-2">
            {status.current_step_name}
          </p>
        )}
      </div>

      <div className="space-y-2">
        {STEP_NAMES.slice(1).map((name, i) => {
          const stepNum = i + 1;
          const completed = status?.steps_completed?.some((s) => s.step === stepNum);
          const current = status?.generation_step === stepNum && !isComplete;
          return (
            <div key={stepNum} className={`flex items-center gap-3 p-2 rounded ${current ? "bg-blue-50" : ""}`}>
              <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
                ${completed ? "bg-green-500 text-white" : current ? "bg-blue-500 text-white animate-pulse" : "bg-slate-200 text-slate-500"}`}>
                {completed ? "✓" : stepNum}
              </span>
              <span className={`text-sm ${completed ? "text-green-700" : current ? "text-blue-700 font-medium" : "text-slate-500"}`}>
                {name}
              </span>
              {current && <Badge variant="secondary" className="ml-auto text-xs">In progress</Badge>}
            </div>
          );
        })}
      </div>

      {isComplete && (
        <div className="flex gap-3 justify-center">
          <Button onClick={() => router.push(`/applications/${applicationId}`)}>
            Review Application
          </Button>
          <Button variant="outline" onClick={() => router.push(`/applications/${applicationId}/claims`)}>
            View Omnibus Claim
          </Button>
        </div>
      )}

      {isError && (
        <div className="bg-red-50 border border-red-200 rounded p-4">
          <p className="text-red-700 text-sm">
            {(status as any)?.generation_log?.error || "An unexpected error occurred."}
          </p>
        </div>
      )}
    </div>
  );
}
