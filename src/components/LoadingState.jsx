import { Loader2 } from "lucide-react";

export default function LoadingState({ message = "Loading your nutrition space..." }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <Loader2 size={24} className="spin-icon" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
