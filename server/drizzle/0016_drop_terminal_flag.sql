-- A workphase has no Done setting: whether an item is finished is its own status (wiki item-status §2.1), and
-- nothing reads the flag these columns hold. A workphase or a template's phase that holds it stays, an ordinary
-- workphase, as every read already treats it.
ALTER TABLE `workflow_template_phases` DROP COLUMN `is_terminal`;--> statement-breakpoint
ALTER TABLE `workphases` DROP COLUMN `is_terminal`;