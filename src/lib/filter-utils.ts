import type { QueryBuilderFilter } from "~/components/data-table/data-table-query-builder";

/**
 * Evaluates a single filter condition against a value
 * @param value - The value to test
 * @param operator - The filter operator to apply
 * @param filterValue - The filter value(s) to compare against
 * @returns true if the condition matches, false otherwise
 */
export function evaluateCondition(
  value: string,
  operator: string,
  filterValue: string | string[]
): boolean {
  const values = Array.isArray(filterValue) ? filterValue : [filterValue];

  switch (operator) {
    case "equals":
      return value === values[0];
    case "not_equal":
      return value !== values[0];
    case "starts_with":
      return value.toLowerCase().startsWith(values[0]?.toLowerCase() ?? "");
    case "ends_with":
      return value.toLowerCase().endsWith(values[0]?.toLowerCase() ?? "");
    case "is_one_of":
      return values.includes(value);
    case "is_not_one_of":
      return !values.includes(value);
    default:
      return true;
  }
}

/**
 * Evaluates a complex query filter with multiple conditions
 * @param value - The value to test
 * @param filter - The QueryBuilderFilter containing multiple conditions and logic
 * @returns true if the filter matches, false otherwise
 */
export function evaluateQueryFilter(
  value: string,
  filter: QueryBuilderFilter
): boolean {
  if (filter.conditions.length === 0) return true;

  const results = filter.conditions.map((condition) => {
    // Skip empty conditions
    if (Array.isArray(condition.value) && condition.value.length === 0) {
      return true;
    }
    if (typeof condition.value === "string" && condition.value === "") {
      return true;
    }

    return evaluateCondition(value, condition.operator, condition.value);
  });

  return filter.logic === "AND" ? results.every((r) => r) : results.some((r) => r);
}

