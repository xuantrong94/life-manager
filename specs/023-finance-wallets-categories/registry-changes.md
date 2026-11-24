~ fn:formatVnd (planned→active)
~ fn:formatVndShort (planned→active)
~ fn:parseVnd (planned→active)
~ tbl:fin_accounts (planned→active)
~ tbl:fin_categories (planned→active)
~ route:/finance
+ fn:ensureFinanceDefaults
+ fn:listWallets
+ fn:listCategories
+ fn:listActiveWallets
+ fn:listActiveCategories
+ fn:normalizeFinanceName
+ fn:isDuplicateName
+ fn:canArchiveWallet
+ const:DEFAULT_CATEGORIES
+ const:CATEGORY_ICONS
+ const:CATEGORY_COLORS
+ act:createWalletAction
+ act:updateWalletAction
+ act:setWalletArchivedAction
+ act:createCategoryAction
+ act:updateCategoryAction
+ act:setCategoryArchivedAction
+ cmp:FinanceTabs
+ cmp:WalletList
+ cmp:WalletSheet
+ cmp:CategoryList
+ cmp:CategorySheet
