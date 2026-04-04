import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

export default function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="flex items-center gap-2 bg-amber-50 border-b border-amber-200 px-4 py-2 text-sm text-amber-800 no-print"
      data-ocid="offline.banner"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-600" />
      <span className="font-medium">You are offline.</span>
      <span className="text-amber-700">
        Showing last saved data. Changes cannot be saved until you reconnect.
      </span>
    </div>
  );
}
