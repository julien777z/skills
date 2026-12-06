import type { ReactNode } from "react";

export function ScrollTable({ children }: { children: ReactNode }) {
  return (
    <div data-keep-scroll className="overflow-x-auto">
      <table className="w-full text-sm [&_code]:wrap-normal">{children}</table>
    </div>
  );
}
