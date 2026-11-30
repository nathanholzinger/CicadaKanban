ALTER TABLE `items` ADD `status` text DEFAULT 'backlog' NOT NULL;
--> statement-breakpoint
-- Each item's starting status, read once from the terminal flag as the database stood before this
-- migration (wiki item-status §1). A Free item filed in a terminal workphase is Done, and keeps its
-- completion time, or takes its last update when it has none. The workphase reference stays.
UPDATE `items`
SET `status` = 'done', `completed_at` = COALESCE(`completed_at`, `updated_at`)
WHERE NOT (`is_attached` = 1 AND `parent_id` IS NOT NULL)
  AND `workphase_id` IN (SELECT `id` FROM `workphases` WHERE `is_terminal` = 1);
--> statement-breakpoint
-- Every other item is Active, an attached one included, and none is Backlog: a status of its own
-- is what an attached item reads once it's detached. An Active item holds no completion time.
UPDATE `items` SET `status` = 'active', `completed_at` = NULL WHERE `status` <> 'done';
--> statement-breakpoint
-- The workflow each project uses: the one it owns, or its nearest ancestor's (wiki project-tree §10).
-- A project that owns two takes the one stored first, as `effectiveWorkflowIdForProject` does.
CREATE TEMP TABLE `status_migration_workflow` AS
WITH RECURSIVE `lineage`(`project_id`, `ancestor_id`, `depth`) AS (
  SELECT `id`, `id`, 0 FROM `projects`
  UNION ALL
  SELECT `l`.`project_id`, `p`.`parent_id`, `l`.`depth` + 1
  FROM `lineage` `l` JOIN `projects` `p` ON `p`.`id` = `l`.`ancestor_id`
  WHERE `p`.`parent_id` IS NOT NULL AND `l`.`depth` < 100
)
SELECT `project_id`, `workflow_id` FROM (
  SELECT `l`.`project_id` AS `project_id`, `w`.`id` AS `workflow_id`,
    ROW_NUMBER() OVER (PARTITION BY `l`.`project_id` ORDER BY `l`.`depth`, `w`.`rowid`) AS `n`
  FROM `lineage` `l` JOIN `workflows` `w` ON `w`.`project_id` = `l`.`ancestor_id`
) WHERE `n` = 1;
--> statement-breakpoint
-- The Free items that hold a place in a workflow's order: Backlog or Active, in a project that uses
-- the workflow, whatever workphase each holds (wiki item-positioning §2). `kept` is the position an
-- item can keep: one it holds, from the order of its own workflow. A position held with a workphase
-- of another workflow was ranked in that one, and a null position holds no rank.
CREATE TEMP TABLE `status_migration_order` AS
SELECT `i`.`id` AS `id`, `e`.`workflow_id` AS `workflow_id`, `i`.`created_at` AS `created_at`,
  CASE WHEN `i`.`position` IS NOT NULL AND (`i`.`workphase_id` IS NULL OR `ph`.`workflow_id` = `e`.`workflow_id`)
    THEN `i`.`position` END AS `kept`
FROM `items` `i`
JOIN `status_migration_workflow` `e` ON `e`.`project_id` = `i`.`project_id`
LEFT JOIN `workphases` `ph` ON `ph`.`id` = `i`.`workphase_id`
WHERE `i`.`status` <> 'done' AND NOT (`i`.`is_attached` = 1 AND `i`.`parent_id` IS NOT NULL);
--> statement-breakpoint
-- An item with no position to keep is appended after its workflow's last kept one, the oldest
-- first and the lower id first among equal creation times (wiki positioning §3's append).
CREATE TEMP TABLE `status_migration_append` AS
SELECT `id`, `workflow_id`,
  ROW_NUMBER() OVER (PARTITION BY `workflow_id` ORDER BY `created_at`, `id`) AS `n`
FROM `status_migration_order` WHERE `kept` IS NULL;
--> statement-breakpoint
UPDATE `items`
SET `position` = (
  SELECT COALESCE((SELECT MAX(`k`.`kept`) FROM `status_migration_order` `k` WHERE `k`.`workflow_id` = `a`.`workflow_id`), 0) + `a`.`n`
  FROM `status_migration_append` `a` WHERE `a`.`id` = `items`.`id`
)
WHERE `id` IN (SELECT `id` FROM `status_migration_append`);
--> statement-breakpoint
DROP TABLE `status_migration_append`;
--> statement-breakpoint
DROP TABLE `status_migration_order`;
--> statement-breakpoint
DROP TABLE `status_migration_workflow`;
--> statement-breakpoint
-- The seeded templates lose their "Done" phase: Done is a status now, and every workflow made from
-- a template would be born with the double. Workflows already made from them keep theirs.
DELETE FROM `workflow_template_phases`
WHERE `is_terminal` = 1
  AND `template_id` IN (SELECT `id` FROM `workflow_templates` WHERE `name` IN ('quick', 'flow'));
--> statement-breakpoint
UPDATE `workflow_templates`
SET `description` = 'Single-phase workflow for quick tasks'
WHERE `name` = 'quick' AND `description` = 'Simple two-step workflow for quick tasks';
