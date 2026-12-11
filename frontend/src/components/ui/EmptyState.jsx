import { Inbox } from "lucide-react";

// Friendly placeholder shown when a list has no items yet.
const EmptyState = ({ title = "Nothing here yet", message = "" }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <Inbox className="h-10 w-10 text-gray-400" />
      <p className="text-lg font-semibold text-gray-600">{title}</p>
      {message ? <p className="text-gray-500">{message}</p> : null}
    </div>
  );
};

export default EmptyState;
