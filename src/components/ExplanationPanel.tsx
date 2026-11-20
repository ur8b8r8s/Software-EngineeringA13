import { useEffect, useState } from "react";
import { Sparkles, ShieldCheck, AlertTriangle } from "lucide-react";
import { requestExplanation } from "@/mockLlm";
import type { ExplanationRequest } from "@/types";

interface Props {
  request: ExplanationRequest | null;
}

export default function ExplanationPanel({ request }: Props) {
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [usedFallback, setUsedFallback] = useState(false);

  useEffect(() => {
    if (!request) {
      setExplanation(null);
      setUsedFallback(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    requestExplanation(request)
      .then((result) => {
        if (cancelled) return;
        setExplanation(result.explanation);
        setUsedFallback(result.usedFallback);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [request]);

  if (!request) return null;

  return (
    <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-4 h-4 text-blue-600" />
        <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
          AI-Generated Explanation
        </span>
        <span className="text-[10px] font-medium text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">
          mock adapter
        </span>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-2">
          <div className="w-3.5 h-3.5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <span className="text-xs text-slate-400">Generating explanation…</span>
        </div>
      ) : (
        <p className="text-sm text-slate-600 leading-relaxed">{explanation}</p>
      )}

      {usedFallback && !loading && (
        <p className="flex items-center gap-1.5 text-xs text-amber-600 mt-2">
          <AlertTriangle className="w-3.5 h-3.5" />
          Shown from the rule-based checker (AI explanation unavailable).
        </p>
      )}

      <p className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-2">
        <ShieldCheck className="w-3 h-3" />
        The AI only explains the confirmed result. It never decides availability or changes bookings.
      </p>
    </div>
  );
}
