~ mod:todo (planned→active)
+ tbl:todos
~ type:TodoItem (planned→active)
~ type:CalendarItem (planned→active)
~ route:/todo
~ cmp:QuickAddSheet
+ fn:listTodosByDate
+ fn:sortTodos
+ fn:formatTodoMeta
+ act:createTodoAction
+ act:updateTodoAction
+ act:deleteTodoAction
+ act:restoreTodoAction
+ cmp:TodoSheet
+ cmp:TodoList
+ cmp:TodoRowMenu
+ cmp:DropdownMenu
