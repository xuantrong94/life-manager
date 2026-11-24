~ feat:FR-8 (planned→active)
~ feat:FR-12 (planned→active)
~ route:/calendar
~ cmp:EventList
- cmp:CalendarDayNav
- fn:listEventsByDate
+ type:CalendarView
+ const:CALENDAR_TYPE_CHIPS
+ fn:parseCalendarView
+ fn:buildMonthGrid
+ fn:buildWeekDays
+ fn:groupEventsByDate
+ fn:shiftCalendarDate
+ fn:listEventsInRange
+ fn:addMonths
+ fn:formatMonthYear
+ fn:formatWeekRange
+ cmp:CalendarToolbar
+ cmp:CalendarTypeChips
+ cmp:CalendarGrid
