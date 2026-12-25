import { useState } from 'react';
import type { ItemDetail, TrackingMode } from '../../types';
import { updateItem, type ItemWriteResponse } from '../../api/items';
import { SELECT_BASE } from './pillUtils';
import { DetailSection } from './DetailSection';

interface TrackingSectionProps {
  item: ItemDetail;
  onSelfUpdated: (updated: ItemWriteResponse) => void;
}

const TRACKING_OPTIONS: readonly { value: TrackingMode; label: string }[] = [
  { value: 'workflow', label: 'Workflow' },
  { value: 'quick', label: 'Quick' },
];

// The Tracking control: a Free item's saved Tracking choice, which it writes alone (wiki item-status §4.7).
// The Sheet shows it only for a Free item. It shows the choice as saved, and a refusal shows the API's
// message, as the parent picker does. Its look is part of the Sheet's working placeholder (wiki item-sheet).
export function TrackingSection({ item, onSelfUpdated }: TrackingSectionProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const trackingMode = e.target.value as TrackingMode;
    setSaving(true);
    setError('');
    try {
      onSelfUpdated(await updateItem(item.id, { trackingMode }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change tracking');
    } finally {
      setSaving(false);
    }
  }

  return (
    <DetailSection label="Tracking">
      <select
        value={item.trackingMode}
        onChange={handleChange}
        disabled={saving}
        aria-label="Tracking"
        className={`${SELECT_BASE} w-full`}
      >
        {TRACKING_OPTIONS.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </DetailSection>
  );
}
