import type { FormSection } from './FormCards';
import type { FormStep } from './FormSteps';

export const toTabs = (steps: FormStep[], aside: FormSection[]): FormStep[] =>
  steps
    .filter((step) => !step.inTab)
    .map((tab, index) => {
      const joined = steps.filter((step) => step.inTab === tab.key);
      return {
        ...tab,
        fields: [tab, ...joined].flatMap((step) => step.fields ?? []),
        sections: [...[tab, ...joined].flatMap((step) => step.sections), ...(index ? [] : aside)],
      };
    });
