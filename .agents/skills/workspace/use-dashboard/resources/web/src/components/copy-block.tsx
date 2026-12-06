import * as React from "react";
import { Check, CircleAlert, Copy } from "lucide-react";

import { linkedMarkdown, Text, useReferenceLinks } from "@dashboard/components/text";
import { Button } from "@dashboard/components/ui/button";
import type { CopyText } from "@dashboard/types";

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    if (!copied) throw new Error("Copy failed");
  }
}

export function CopyBlock({ copy }: { copy: CopyText }) {
  const [result, setResult] = React.useState<"copied" | "failed" | null>(null);
  const links = useReferenceLinks();

  return (
    <div className="space-y-2 rounded-md border p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          <Text value={copy.label} />
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            try {
              await writeClipboard(linkedMarkdown(copy.text, links));
              setResult("copied");
            } catch {
              setResult("failed");
            }
            window.setTimeout(() => setResult(null), 1500);
          }}
        >
          {result === "copied" ? <Check /> : result === "failed" ? <CircleAlert /> : <Copy />}
          {result === "copied" ? "Copied" : result === "failed" ? "Copy failed" : "Copy"}
        </Button>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-6">
        <Text value={copy.text} />
      </p>
    </div>
  );
}
