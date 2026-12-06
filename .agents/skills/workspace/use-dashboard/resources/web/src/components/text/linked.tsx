import { BreakAtSeparators } from "@dashboard/components/text/break-at-separators";
import { Type } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { References, Segmented, textPieces } from "@dashboard/lib/references";
import { useContext } from "react";

function Plain({ text, full }: { text: string; full: string }) {
  return useContext(Segmented) ? <BreakAtSeparators full={full}>{text}</BreakAtSeparators> : text;
}

function ReferenceLink({ text, url, trailing, full }: { text: string; url?: string; trailing: string; full: string }) {
  const anchor = <WebLink href={url}>{text}</WebLink>;

  if (!trailing) return anchor;

  return (
    <Type nowrap>
      {anchor}
      <Plain text={trailing} full={full} />
    </Type>
  );
}

export function Linked({ value }: { value: string }) {
  const links = useContext(References);

  if (!links) return <Plain text={value} full={value} />;

  return (
    <>
      {textPieces(value, links.pattern).map((piece) =>
        piece.match ? (
          <ReferenceLink key={piece.at} text={piece.text} url={links.urls.get(piece.text)} trailing={piece.trailing} full={value} />
        ) : (
          <Plain key={piece.at} text={piece.text} full={value} />
        ),
      )}
    </>
  );
}
