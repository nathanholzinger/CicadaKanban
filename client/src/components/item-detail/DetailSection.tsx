// Shared section header, form-actions wrapper and labelled checkbox for ItemDetailPanel sections and the
// add forms (`InlineItemForm.tsx`).

import type { ChangeEvent, ReactNode } from 'react';
import { SECTION_LABEL, BTN_ADD_TRIGGER, BTN_PRIMARY, BTN_CANCEL } from './pillUtils';

interface DetailSectionProps {
  /** The section's title, e.g. "Children" or "Children (3)" — a ReactNode so
   *  a caller can embed a dynamic count. */
  label: ReactNode;
  /** Shows a small "+ Add"-style trigger next to the label when given.
   *  Callers pass `undefined` (rather than omitting the prop) while their
   *  own add-form is open, so the trigger and the form are never both
   *  visible at once. Omit entirely for a label-only section (ParentSection,
   *  AgentSection). */
  onAdd?: () => void;
  /** Trigger text — default '+ Add'. */
  addLabel?: string;
  /** Why the trigger can't be used, when it can't: it shows disabled, saying so on hover. Unlike
   *  leaving `onAdd` out, which hides it. */
  addDisabledReason?: string | null;
  children: ReactNode;
}

// The section header row (label + conditional "+ Add" toggle) over the
// section's body. `children` is that body — item list, empty state, error
// message, add-form — none of which follows a common enough shape to pull
// in here too.
export function DetailSection({
  label,
  onAdd,
  addLabel = '+ Add',
  addDisabledReason = null,
  children,
}: DetailSectionProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <p className={SECTION_LABEL}>{label}</p>
        {onAdd && (
          <button
            onClick={onAdd}
            disabled={addDisabledReason !== null}
            title={addDisabledReason ?? undefined}
            className={`${BTN_ADD_TRIGGER} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-zinc-500`}
          >
            {addLabel}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

interface FormActionsProps {
  /** Submit button text — default 'Add'. */
  submitLabel?: string;
  onCancel: () => void;
  disabled?: boolean;
}

// The add-form footer (BTN_PRIMARY/BTN_CANCEL pair). Rendered as siblings
// rather than wrapped in a container of its own, since a caller's footer
// row sometimes also holds a <select> before these two buttons
// (InlineItemForm, AttachmentsSection) and sometimes doesn't
// (LabelsSection) — the wrapping `<div className="flex ... gap-2">` stays
// the caller's to write.
export function FormActions({ submitLabel = 'Add', onCancel, disabled }: FormActionsProps) {
  return (
    <>
      <button type="submit" disabled={disabled} className={`${BTN_PRIMARY} disabled:opacity-50`}>
        {submitLabel}
      </button>
      <button type="button" onClick={onCancel} className={BTN_CANCEL}>
        Cancel
      </button>
    </>
  );
}

interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}

// A checkbox with its label beside it, the whole label clickable: the Sheet's Attached checkbox
// (ParentSection) and an add form's Quick option (InlineItemForm).
export function CheckboxField({ label, checked, onChange, disabled }: CheckboxFieldProps) {
  return (
    <label className="flex shrink-0 cursor-pointer items-center gap-1 text-xs text-zinc-400">
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} className="accent-blue-500" />
      {label}
    </label>
  );
}
