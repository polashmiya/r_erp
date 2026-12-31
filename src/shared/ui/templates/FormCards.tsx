import { Fragment, type ReactNode } from 'react';

export interface FormSection {
  key: string;
  content: ReactNode;
}

export function JoinedCard({ sections }: { sections: FormSection[] }) {
  return (
    <section className="erp-card erp-joined">
      {sections.map((section) => (
        <Fragment key={section.key}>{section.content}</Fragment>
      ))}
    </section>
  );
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
