import { Fragment, useContext } from "react";

import { BreakAtSeparators } from "@dashboard/components/text/break-at-separators";
import { Type } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { References, Segmented, splitPunctuation } from "@dashboard/lib/references";

export function Linked({ value }: { value: string }) {
  const links = useContext(References);
  const segmented = useContext(Segmented);
  const plain = (part: string) => (segmented ? <BreakAtSeparators full={value}>{part}</BreakAtSeparators> : part);

  if (!links) return <>{plain(value)}</>;

  const parts = value.split(links.pattern);

  return (
    <>
      {parts.map((part, index) => {
        if (!(index % 2)) return <Fragment key={index}>{plain(index ? splitPunctuation(part)[1] : part)}</Fragment>;

        const [punctuation] = splitPunctuation(parts[index + 1]);
        const anchor = <WebLink href={links.urls.get(part)}>{part}</WebLink>;

        return punctuation ? (
          <Type key={index} nowrap>
            {anchor}
            {plain(punctuation)}
          </Type>
        ) : (
          <Fragment key={index}>{anchor}</Fragment>
        );
      })}
    </>
  );
}
