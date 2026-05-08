"use client";
import Link from "next/link";

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div className="text-center py-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-3">PatentForge</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          AI-powered provisional patent application generator using Ronald Slusky's
          "Invention Analysis and Claiming" methodology.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/components" className="block group">
          <div className="border border-slate-200 rounded-xl p-6 bg-white hover:shadow-md hover:border-slate-300 transition-all">
            <div className="text-3xl mb-3">🧩</div>
            <h2 className="text-xl font-semibold mb-2">Components</h2>
            <p className="text-slate-600 text-sm">
              Define invention components as problem-solution pairs. The foundation of Slusky's methodology.
            </p>
          </div>
        </Link>
        <Link href="/inventions" className="block group">
          <div className="border border-slate-200 rounded-xl p-6 bg-white hover:shadow-md hover:border-slate-300 transition-all">
            <div className="text-3xl mb-3">💡</div>
            <h2 className="text-xl font-semibold mb-2">Inventions</h2>
            <p className="text-slate-600 text-sm">
              Compose inventions by combining components with hashtag context. Generate complete patent applications.
            </p>
          </div>
        </Link>
        <div className="border border-slate-200 rounded-xl p-6 bg-white">
          <div className="text-3xl mb-3">📋</div>
          <h2 className="text-xl font-semibold mb-2">Applications</h2>
          <p className="text-slate-600 text-sm">
            Review, edit, and export generated patent applications. Omnibus claim review, priority validation, DOCX export.
          </p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
        <h3 className="font-semibold text-amber-900 mb-3">Slusky Methodology Workflow</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { step: "1", label: "Define Components", desc: "Problem → Solution pairs" },
            { step: "2", label: "Compose Invention", desc: "Select + hashtag context" },
            { step: "3", label: "AI Synthesizes", desc: "Master PSS + inventive departure" },
            { step: "4", label: "Create Claim", desc: "Single omnibus claim" },
            { step: "5", label: "Export DOCX", desc: "USPTO-formatted application" },
          ].map(({ step, label, desc }) => (
            <div key={step} className="text-center">
              <div className="w-8 h-8 bg-amber-700 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-2">
                {step}
              </div>
              <p className="text-xs font-medium text-amber-900">{label}</p>
              <p className="text-xs text-amber-600">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-semibold mb-2">Quick Start</h3>
          <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
            <li>Go to <Link href="/components" className="text-blue-600 hover:underline">Components</Link> and define your invention components</li>
            <li>Each component = a problem + the solution to that problem</li>
            <li>Go to <Link href="/inventions" className="text-blue-600 hover:underline">Inventions</Link> and create an invention</li>
            <li>Select components, add context hashtags (#iot, #medical, etc.)</li>
            <li>Click "Generate Patent Application" and wait ~5-10 minutes</li>
            <li>Review, edit sections, validate priority support, export DOCX</li>
          </ol>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-semibold mb-2">Slusky Core Principles</h3>
          <ul className="text-sm text-slate-600 space-y-1">
            <li>✓ Inventions are CONCEPTS, not things</li>
            <li>✓ Begin from the PROBLEM, not the embodiment</li>
            <li>✓ Separate WHAT solves the problem from HOW</li>
            <li>✓ Define, don't explain</li>
            <li>✓ Pack only what you need</li>
            <li>✓ Scrutinize every modifier</li>
            <li>✓ Planned Retreat: fallback disclosure from broad to narrow</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
