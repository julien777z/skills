import { SectionLayout } from "@dashboard/components/section/section-layout";
import { SpecProviders } from "@dashboard/spec/spec-providers";
import type { PageLayout, Section } from "@dashboard/types";

export function SpecSections({ sections, layout, scope }: { sections: Section[]; layout?: PageLayout; scope?: string }) {
  return (
    <SpecProviders>
      <SectionLayout sections={sections} layout={layout} scope={scope} />
    </SpecProviders>
  );
}
