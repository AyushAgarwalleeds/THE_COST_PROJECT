"use client";
import { useEffect, useState } from "react";
export default function Platform() {
  const [offline, setOffline] = useState(false),
    [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  useEffect(() => {
    const check = () => setOffline(!navigator.onLine);
    check();
    window.addEventListener("offline", check);
    window.addEventListener("online", check);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg.waiting) setWaiting(reg.waiting);
          reg.addEventListener("updatefound", () => {
            const next = reg.installing;
            next?.addEventListener("statechange", () => {
              if (
                next.state === "installed" &&
                navigator.serviceWorker.controller
              )
                setWaiting(next);
            });
          });
        })
        .catch(() => {});
    }
    return () => {
      window.removeEventListener("offline", check);
      window.removeEventListener("online", check);
    };
  }, []);
  return (
    <>
      {offline && (
        <aside className="status-toast" role="status">
          Offline · Device books are available
        </aside>
      )}
      {waiting && (
        <aside className="status-toast">
          Update available. Save your draft first.{" "}
          <button
            onClick={() => {
              navigator.serviceWorker.addEventListener(
                "controllerchange",
                () => location.reload(),
                { once: true },
              );
              waiting.postMessage("activate");
            }}
          >
            Update
          </button>
        </aside>
      )}
    </>
  );
}
