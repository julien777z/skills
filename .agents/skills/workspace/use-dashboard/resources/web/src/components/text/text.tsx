import { Fragment } from "react";

import { InlineCode } from "@dashboard/components/text/inline-code";
import { Linked } from "@dashboard/components/text/linked";
import { Type } from "@dashboard/components/text/type";
import { splitPunctuation } from "@dashboard/lib/references";

const CODE_SPAN = /(`[^`]+`)/g;

export function Text({ value }: { value: string }) {
  const parts = value.split(CODE_SPAN);

  return (
    <>
      {parts.map((part, index) => {
        if (!(index % 2)) return <Linked key={index} value={index ? splitPunctuation(part)[1] : part} />;

        const code = part.slice(1, -1);
        const [punctuation] = splitPunctuation(parts[index + 1]);
        const chip = (
          <InlineCode value={code}>
            <Linked value={code} />
          </InlineCode>
        );

        return punctuation ? (
          <Type key={index} nowrap>
            {chip}
            {punctuation}
          </Type>
        ) : (
          <Fragment key={index}>{chip}</Fragment>
        );
      })}
    </>
  );
}
