// The panel's add form: its drafts are the panel's own, cleared by an add that made a workphase, by Cancel
// and by Escape, and kept otherwise.

import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WorkphaseManagerPanel from './WorkphaseManagerPanel';

function renderPanel(onCreate: (name: string) => Promise<boolean>) {
  render(
    <WorkphaseManagerPanel
      workphases={[]}
      notice=""
      onCreate={onCreate}
      onRename={async () => {}}
      onDelete={async () => {}}
    />,
  );
}

async function typeName(name: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: '+ Add workphase' }));
  await user.type(screen.getByRole('textbox', { name: 'Workphase name' }), name);
  return user;
}

describe('WorkphaseManagerPanel: adding a workphase', () => {
  it('asks to create the typed name, and closes the form once it is made', async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    renderPanel(onCreate);
    const user = await typeName('Review');

    await user.click(screen.getByRole('button', { name: 'Add workphase' }));

    expect(onCreate).toHaveBeenCalledWith('Review');
    await waitFor(() => expect(screen.queryByRole('textbox', { name: 'Workphase name' })).toBeNull());
  });

  it('keeps the form and the typed name when nothing was made', async () => {
    const onCreate = vi.fn().mockResolvedValue(false);
    renderPanel(onCreate);
    const user = await typeName('Review');

    await user.click(screen.getByRole('button', { name: 'Add workphase' }));

    await waitFor(() => expect(onCreate).toHaveBeenCalledOnce());
    expect(screen.getByRole('textbox', { name: 'Workphase name' })).toHaveValue('Review');
  });

  it('drops the typed name on Cancel and on Escape', async () => {
    renderPanel(vi.fn());
    const user = await typeName('Review');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('textbox', { name: 'Workphase name' })).toBeNull();

    await user.click(screen.getByRole('button', { name: '+ Add workphase' }));
    expect(screen.getByRole('textbox', { name: 'Workphase name' })).toHaveValue('');
    await user.type(screen.getByRole('textbox', { name: 'Workphase name' }), 'Other{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Workphase name' })).toBeNull();

    await user.click(screen.getByRole('button', { name: '+ Add workphase' }));
    expect(screen.getByRole('textbox', { name: 'Workphase name' })).toHaveValue('');
  });
});
