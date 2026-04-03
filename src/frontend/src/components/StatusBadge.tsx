import { Badge } from "@/components/ui/badge";
import { Status, Status__1, Status__2 } from "../backend";

interface StatusBadgeProps {
  status: Status__2 | Status | Status__1 | string;
}

type StatusConfig = { label: string; className: string };

function getStatusConfig(status: string): StatusConfig {
  // Appointment statuses
  if (status === Status__2.confirmed)
    return {
      label: "Confirmed",
      className: "bg-green-100 text-green-700 border-green-200",
    };
  if (status === Status__2.pending)
    return {
      label: "Pending",
      className: "bg-amber-100 text-amber-700 border-amber-200",
    };
  if (status === Status__2.cancelled)
    return {
      label: "Cancelled",
      className: "bg-red-100 text-red-700 border-red-200",
    };
  // Lab statuses - check specific values
  if (status === Status.ordered)
    return {
      label: "Ordered",
      className: "bg-purple-100 text-purple-700 border-purple-200",
    };
  if (status === Status.processing)
    return {
      label: "Processing",
      className: "bg-amber-100 text-amber-700 border-amber-200",
    };
  // Bill statuses
  if (status === Status__1.paid)
    return {
      label: "Paid",
      className: "bg-green-100 text-green-700 border-green-200",
    };
  if (status === Status__1.unpaid)
    return {
      label: "Unpaid",
      className: "bg-red-100 text-red-700 border-red-200",
    };
  // completed is shared between Status__2 and Status (both = "completed")
  if (status === "completed")
    return {
      label: "Completed",
      className: "bg-blue-100 text-blue-700 border-blue-200",
    };
  return {
    label: status,
    className: "bg-gray-100 text-gray-700 border-gray-200",
  };
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = getStatusConfig(status as string);

  return (
    <Badge
      variant="outline"
      className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.className}`}
    >
      {config.label}
    </Badge>
  );
}
