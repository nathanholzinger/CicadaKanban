-- A Free item with no project, or whose project uses no workflow, its own or an ancestor's (wiki project-tree §10),
-- holds no workphase and no place in an order (wiki item-attachment §2a, §9; wiki item-positioning §7.3). An
-- item's create and its writes leave such an item holding neither, and this clears what a row already holds,
-- what a project's move out of every workflow or a workflow's delete left included. An Attached item keeps its
-- place among its siblings, so its row stays as it is, and nothing else changes.
WITH RECURSIVE `lineage`(`project_id`, `ancestor_id`, `depth`) AS (
  SELECT `id`, `id`, 0 FROM `projects`
  UNION ALL
  SELECT `l`.`project_id`, `p`.`parent_id`, `l`.`depth` + 1
  FROM `lineage` `l` JOIN `projects` `p` ON `p`.`id` = `l`.`ancestor_id`
  WHERE `p`.`parent_id` IS NOT NULL AND `l`.`depth` < 100
)
UPDATE `items`
SET `workphase_id` = NULL, `position` = NULL
WHERE NOT (`is_attached` = 1 AND `parent_id` IS NOT NULL)
  AND (`workphase_id` IS NOT NULL OR `position` IS NOT NULL)
  AND (`project_id` IS NULL OR `project_id` NOT IN (
    SELECT `l`.`project_id` FROM `lineage` `l` JOIN `workflows` `w` ON `w`.`project_id` = `l`.`ancestor_id`
  ));
