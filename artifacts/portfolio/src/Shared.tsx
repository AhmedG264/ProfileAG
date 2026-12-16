import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
export const categories = [
  "Corporate Websites",
  "eCommerce",
  "Education",
  "Healthcare",
  "Travel & Tourism",
  "Real Estate",
  "Business & Services",
  "Technology & Platforms",
  "Creative & Media",
];
export function Status({
  q,
}: {
  q: {
    isLoading: boolean;
    isError: boolean;
    refetch: () => unknown;
    data?: unknown[];
  };
}) {
  return q.isLoading ? (
    <div className="skeleton" aria-label="Loading" />
  ) : q.isError ? (
    <button onClick={() => q.refetch()}>Unable to load. Retry</button>
  ) : !q.data?.length ? (
    <p className="panel">No entries yet.</p>
  ) : null;
}
export function Modal({
  close,
  children,
  light = false,
}: {
  close: () => void;
  children: ReactNode;
  light?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className={light ? "light" : ""} onCancel={close}>
      <button aria-label="Close" style={{ marginLeft: "auto" }} onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
