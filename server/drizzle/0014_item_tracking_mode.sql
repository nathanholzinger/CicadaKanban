-- Every item already stored takes the default, Workflow, as a create that names no tracking does. A Free item
-- whose workflow has a workphase is tracked by it, and any other is tracked by Quick whatever it's saved as
-- (wiki item-status §2.2, §2.3).
ALTER TABLE `items` ADD `tracking_mode` text DEFAULT 'workflow' NOT NULL;
