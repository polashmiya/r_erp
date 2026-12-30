import type { ReactNode } from 'react';

export interface FormSection {
  key: string;
  content: ReactNode;
}

export function FormCards({ sections }: { sections: FormSection[] }) {
  return (
    <div className="erp-form-stack">
      {sections.map((section) => (
        <section key={section.key} className="erp-card erp-form-block">
          {section.content}
        </section>
      ))}
    </div>
  );
}
