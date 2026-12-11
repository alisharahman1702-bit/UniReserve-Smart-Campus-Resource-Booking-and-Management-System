import { BOOKING_STATUS_BADGE, RESOURCE_STATUS_BADGE } from "../../utils/constants";

// One small badge component for both booking and resource statuses.
// Pass kind="resource" for resource statuses; defaults to booking statuses.
const StatusBadge = ({ status, kind = "booking" }) => {
  const map = kind === "resource" ? RESOURCE_STATUS_BADGE : BOOKING_STATUS_BADGE;
  const color = map?.[status] || "badge-ghost";

  return <span className={`badge ${color} badge-sm`}>{status}</span>;
};

export default StatusBadge;
