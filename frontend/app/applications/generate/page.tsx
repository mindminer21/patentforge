"use client";
import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { GenerationProgress } from "@/components/GenerationProgress";

function GenerateContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const applicationId = searchParams.get("id");

  if (!applicationId) {
    return (
      <div className="text-center py-16">
        <p className="text-red-600">No application ID provided.</p>
      </div>
    );
  }

  return (
    <div className="py-8">
      <GenerationProgress
        applicationId={applicationId}
        onComplete={() => {
          // Auto-redirect after a brief delay
          setTimeout(() => {
            router.push(`/applications/${applicationId}`);
          }, 2000);
        }}
      />
    </div>
  );
}

export default function GeneratePage() {
  return (
    <Suspense fallback={<div className="text-center py-16 text-slate-500">Loading...</div>}>
      <GenerateContent />
    </Suspense>
  );
}
