~ feat:FR-9 (planned→active)
~ tbl:events (planned→active)
~ mod:calendar (planned→active)
~ route:/calendar
~ cmp:QuickAddSheet
+ const:EVENT_COLORS
+ type:EventRecord
+ fn:parseCalendarDate
+ fn:sortEvents
+ fn:describeEventDay
+ fn:listEventsByDate
+ act:createEventAction
+ act:updateEventAction
+ act:deleteEventAction
+ act:restoreEventAction
+ cmp:CalendarDayNav
+ cmp:EventList
+ cmp:EventRowMenu
+ cmp:EventSheet
