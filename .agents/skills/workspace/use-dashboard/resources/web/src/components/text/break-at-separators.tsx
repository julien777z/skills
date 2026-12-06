import { observeSegment, PATH_SEPARATOR, SEGMENT_CLASS, Unbroken } from "@dashboard/lib/references";
import { Children, Fragment, isValidElement, type ReactNode, useContext, useLayoutEffect, useRef } from "react";

const SPACES = /(\s+)/;

function Segment({ full, children }: { full: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => (ref.current ? observeSegment(ref.current, full) : undefined), [full]);

  return (
    <span ref={ref} data-segment="" className={SEGMENT_CLASS}>
      {children}
    </span>
  );
}

function textOf(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) =>
      typeof child === "string" || typeof child === "number"
        ? String(child)
        : isValidElement<{ children?: ReactNode }>(child)
          ? textOf(child.props.children)
          : "",
    )
    .join("");
}

function segments(text: string, full: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let at = 0;

  for (const [wordIndex, word] of text.split(SPACES).entries()) {
    if (wordIndex % 2) {
      nodes.push(
        <Fragment key={at}>
          {word}
          <wbr />
        </Fragment>,
      );
    } else {
      let partAt = at;

      for (const part of word.split(PATH_SEPARATOR).filter(Boolean)) {
        if (partAt > at) nodes.push(<wbr key={`${partAt}-break`} />);
        nodes.push(
          <Segment key={partAt} full={full}>
            {part}
          </Segment>,
        );
        partAt += part.length;
      }
    }

    at += word.length;
  }

  return nodes;
}

export function BreakAtSeparators({ children, full }: { children: ReactNode; full?: string }) {
  const whole = full ?? textOf(children);

  if (useContext(Unbroken)) return <>{children}</>;

  return (
    <>
      {Children.map(children, (child) => {
        if (typeof child === "string") return segments(child, whole);

        if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
          return <BreakAtSeparators full={whole}>{child.props.children}</BreakAtSeparators>;
        }

        return child;
      })}
    </>
  );
}
