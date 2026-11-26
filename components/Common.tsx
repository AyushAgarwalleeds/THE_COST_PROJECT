"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { states } from "./format";
export function StateSelect({
  name,
  value,
  onChange,
}: {
  name?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <select
      name={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {states.map(([n, s]) => (
        <option key={n} value={n}>
          {n} · {s}
        </option>
      ))}
    </select>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-labelledby="modal-title"
    >
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button
          className="iconbtn"
          type="button"
          onClick={close}
          aria-label="Close dialog"
        >
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    Banking: "M3 9l9-6 9 6z M5 12v6 M10 12v6 M15 12v6 M20 12v6 M3 21h18",
    Inventory: "M3 7l9-4 9 4-9 4z M3 7v10l9 4 9-4V7 M12 11v10",
    Overview: "M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z",
    Sales: "M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8 M8 12h6",
    Purchases: "M3 7h18l-2 14H5z M8 8V6a4 4 0 018 0v2",
    Journals: "M4 4h16v16H4z M9 4v16 M12 9h5 M12 13h5",
    Reports: "M3 20h18 M6 16v-4 M12 16V5 M18 16V9",
    Settings: "M4 7h16 M4 17h16 M8 4v6 M16 14v6",
    Connect:
      "M10 7l3-3a4 4 0 016 6l-3 3 M14 17l-3 3a4 4 0 01-6-6l3-3 M9 15l6-6",
  };
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name] || paths.Overview} />
    </svg>
  );
}
