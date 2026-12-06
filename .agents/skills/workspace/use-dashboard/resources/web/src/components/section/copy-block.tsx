import { Check, CircleAlert, Copy } from "lucide-react";
import { useContext, useState } from "react";

import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { Button } from "@dashboard/components/ui/button";
import { linkedMarkdown, References } from "@dashboard/lib/references";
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
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const links = useContext(References);
  const handleCopy = async () => {
    try {
      await writeClipboard(linkedMarkdown(copy.text, links));
      setResult("copied");
    } catch {
      setResult("failed");
    }
    window.setTimeout(() => setResult(null), 1500);
  };

  return (
    <Box border="all" radius="md" padding="md">
      <Stack gap="sm">
        <Flex align="center" justify="between" gap="sm">
          <Type size="xs" weight="medium" tone="muted">
            <Text value={copy.label} />
          </Type>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {result === "copied" ? <Check /> : result === "failed" ? <CircleAlert /> : <Copy />}
            {result === "copied" ? "Copied" : result === "failed" ? "Copy failed" : "Copy"}
          </Button>
        </Flex>
        <Type as="p" size="sm" leading="6" wrap="pre-wrap">
          <Text value={copy.text} />
        </Type>
      </Stack>
    </Box>
  );
}
