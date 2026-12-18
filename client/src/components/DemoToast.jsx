
import { useEffect } from "react";

function DemoToast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;

    const timeoutId = window.setTimeout(() => {
      onClose();
    }, 3000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed right-5 top-5 z-[100] w-[calc(100%-2.5rem)] max-w-sm">

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-auto flex items-start gap-3 rounded-xl border border-amber-200 bg-white p-4 shadow-xl shadow-slate-900/10"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold">
          !
        </div>

        <p className="flex-1 text-sm leading-6 text-slate-700">
          {toast.message}
        </p>

        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="shrink-0 rounded-md px-2 text-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          ×
        </button>

      </div>

    </div>
  );
}

export default DemoToast;
