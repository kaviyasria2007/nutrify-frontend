import { Sprout } from "lucide-react";

export default function EmptyState({
  title = "A fresh page",
  message = "Your story starts with the first entry.",
  action = null
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        <Sprout size={25} />
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}
