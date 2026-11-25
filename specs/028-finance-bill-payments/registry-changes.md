~ feat:FR-23 (planned→active)
~ tbl:fin_bill_payments (planned→active)
~ tbl:fin_transactions
~ cmp:BillList
~ route:/finance
~ fn:groupBills
+ type:BillPaymentRow
+ fn:describeBillPayment
+ fn:isPaidInMonth
+ fn:listBillPaymentsInMonth
+ act:payBillAction
+ act:undoBillPaymentAction
+ cmp:BillPaySheet
