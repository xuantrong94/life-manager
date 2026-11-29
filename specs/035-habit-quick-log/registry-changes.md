~ feat:FR-27 (planned→active)
~ tbl:habit_logs (planned→active)
~ mod:habits
~ mod:habits-logic
~ route:/habits
~ cmp:HabitList
+ type:HabitTodayRow
+ fn:periodProgress
+ fn:describePeriodProgress
+ fn:validateHabitLogValue
+ fn:parseHabitTab
+ fn:formatWeekdayDayMonth
+ fn:listHabitsToday
+ act:logHabitAction
+ act:undoHabitLogAction
+ act:setHabitCheckAction
+ cmp:HabitTabs
+ cmp:HabitToday
+ cmp:HabitLogSheet
