~ feat:FR-34 (planned→active)
~ tbl:meal_recipes (planned→active)
~ mod:meals
~ mod:meals-logic
~ route:/meals
+ route:/meals/recipes/[id]
+ type:RecipeRecord
+ const:RECIPE_SEASONINGS
+ fn:isSeasoningName
+ fn:toRecipeSearchKey
+ fn:normalizeSourceUrl
+ fn:listRecipes
+ fn:getRecipe
+ act:createRecipeAction
+ act:updateRecipeAction
+ act:deleteRecipeAction
+ act:restoreRecipeAction
+ cmp:RecipeLibrary
+ cmp:RecipeSheet
+ cmp:RecipeDetail
