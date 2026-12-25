-- A Free Done item holds no position: its done list is ordered by completion time (wiki item-positioning §6).
-- Every write that makes an item Done drops its position, and this drops the one a row already Done still holds.
-- An Attached child keeps its position whatever its status, so its row stays as it is, and nothing else changes.
UPDATE `items`
SET `position` = NULL
WHERE `status` = 'done'
  AND NOT (`is_attached` = 1 AND `parent_id` IS NOT NULL)
  AND `position` IS NOT NULL;
