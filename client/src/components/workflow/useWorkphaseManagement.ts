// The workflow's workphases and their create, rename and delete, for BoardView. The panel's add-form
// drafts are the panel's own (`WorkphaseManagerPanel.tsx`).

import { useState } from 'react';
import type { Workphase } from '../../types';
import { createWorkphase, updateWorkphase, deleteWorkphase } from '../../api/workphases';

export function useWorkphaseManagement(workflowId: string) {
  const [workphases, setWorkphases] = useState<Workphase[]>([]);

  // Whether a workphase was made: a blank name makes none, and a failed create is logged, so the caller
  // keeps its draft and has nothing to reload.
  async function handleCreateWorkphase(name: string): Promise<boolean> {
    const trimmed = name.trim();
    if (!trimmed) return false;
    try {
      const workphase = await createWorkphase({ workflowId, name: trimmed });
      setWorkphases(prev => [...prev, workphase]);
      return true;
    } catch (err) {
      console.error('Failed to create workphase:', err);
      return false;
    }
  }

  async function handleRenameWorkphase(id: string, name: string) {
    try {
      const updated = await updateWorkphase(id, { name });
      setWorkphases(prev => prev.map(w => (w.id === id ? { ...w, name: updated.name } : w)));
    } catch (err) {
      console.error('Failed to rename workphase:', err);
    }
  }

  async function handleDeleteWorkphase(id: string) {
    const result = await deleteWorkphase(id);
    setWorkphases(prev => prev.filter(w => w.id !== id));
    return result;
  }

  return {
    workphases,
    setWorkphases,
    handleCreateWorkphase,
    handleRenameWorkphase,
    handleDeleteWorkphase,
  };
}
