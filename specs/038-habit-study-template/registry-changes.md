~ feat:FR-30 (planned→active)
~ mod:habits
~ mod:habits-logic
~ tbl:habit_items (planned→active)
~ tbl:habits
~ type:HabitRow
~ cmp:HabitSheet
~ cmp:HabitDetail
~ route:/habits/[id]
~ act:createHabitAction
+ const:HABIT_STUDY_PRESET
+ const:HABIT_ITEM_STATUSES
+ type:HabitItem
+ fn:groupHabitItems
+ fn:isHabitItemOverdue
+ fn:listHabitItems
+ act:createHabitItemAction
+ act:updateHabitItemAction
+ act:setHabitItemStatusAction
+ act:deleteHabitItemAction
+ act:restoreHabitItemAction
+ cmp:HabitItems
+ cmp:HabitItemSheet
