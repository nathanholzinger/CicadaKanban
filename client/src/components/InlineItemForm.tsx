// Shared "title + type select + Add/Cancel, Escape to dismiss" form
// (used by BoardColumn and ChildrenSection), with a Quick option where the caller offers one
// (wiki item-attachment §14).

import { useState } from 'react';
import type { ItemType } from '../types';
import { INPUT_LG_RING, SELECT_BASE, escapeToCancel } from './item-detail/pillUtils';
import { CheckboxField, FormActions } from './item-detail/DetailSection';

interface InlineItemFormProps {
  itemTypes: ItemType[];
  /** Type selected on open — BoardColumn defaults to the first available
   *  type (a board card always needs one to render its pill); ChildrenSection
   *  defaults to blank, since "No Type" is a real, selectable option there. */
  initialType?: string;
  /** Whether a blank "No Type" option is offered — see `initialType` above.
   *  Default true. */
  includeNoTypeOption?: boolean;
  noTypeLabel?: string;
  placeholder?: string;
  submitLabel?: string;
  /** Whether the form offers a Quick option, off when the form opens: the caller saves the item as Quick
   *  when it's on, and names no Tracking choice when it's off. Default false. */
  offerQuick?: boolean;
  /** Return (or resolve to) true to fire `onDone`, which a caller typically
   *  uses to hide the form, and unmounting it drops the draft; false leaves the
   *  form open with the draft intact so the user can retry (e.g. after a failed create). `quick` is the Quick option's state, false where none is offered. */
  onSubmit: (title: string, type: string | null, quick: boolean) => boolean | Promise<boolean>;
  /** Called after a successful submit — typically hides the form. */
  onDone: () => void;
  onCancel: () => void;
}

// Lives outside item-detail/ since BoardColumn isn't an item-detail
// section.
export default function InlineItemForm({
  itemTypes,
  initialType = '',
  includeNoTypeOption = true,
  noTypeLabel = 'No Type',
  placeholder = 'Item title...',
  submitLabel = 'Add',
  offerQuick = false,
  onSubmit,
  onDone,
  onCancel,
}: InlineItemFormProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState(initialType);
  const [quick, setQuick] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const succeeded = await onSubmit(title.trim(), type || null, offerQuick && quick);
      if (succeeded) onDone();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <input
        autoFocus
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder={placeholder}
        className={`w-full ${INPUT_LG_RING}`}
        onKeyDown={escapeToCancel(onCancel)}
      />
      <div className="flex items-center gap-2">
        <select value={type} onChange={e => setType(e.target.value)} className={SELECT_BASE}>
          {includeNoTypeOption && <option value="">{noTypeLabel}</option>}
          {itemTypes.map(t => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        {offerQuick && <CheckboxField label="Quick" checked={quick} onChange={e => setQuick(e.target.checked)} />}
        <FormActions submitLabel={submitLabel} onCancel={onCancel} disabled={submitting} />
      </div>
    </form>
  );
}
