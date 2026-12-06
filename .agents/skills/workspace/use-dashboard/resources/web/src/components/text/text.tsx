import { InlineCode } from "@dashboard/components/text/inline-code";
import { Linked } from "@dashboard/components/text/linked";
import { Type } from "@dashboard/components/text/type";
import { textPieces } from "@dashboard/lib/references";

const CODE_SPAN = /(`[^`]+`)/g;

function CodeChip({ span, trailing }: { span: string; trailing: string }) {
  const code = span.slice(1, -1);
  const chip = (
    <InlineCode value={code}>
      <Linked value={code} />
    </InlineCode>
  );

  if (!trailing) return chip;

  return (
    <Type nowrap>
      {chip}
      {trailing}
    </Type>
  );
}

export function Text({ value }: { value: string }) {
  return (
    <>
      {textPieces(value, CODE_SPAN).map((piece) =>
        piece.match ? (
          <CodeChip key={piece.at} span={piece.text} trailing={piece.trailing} />
        ) : (
          <Linked key={piece.at} value={piece.text} />
        ),
      )}
    </>
  );
}
