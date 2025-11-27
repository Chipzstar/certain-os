"use client";

import * as React from "react";
import { X, Search } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Command, CommandList } from "~/components/ui/command";
import { cn } from "~/lib/utils";
import {
  type FilterOperator,
  type FilterCondition,
} from "./data-table-query-builder";

export const OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "equals", label: "equals" },
  { value: "not_equal", label: "not equal" },
  { value: "starts_with", label: "starts with" },
  { value: "ends_with", label: "ends with" },
  { value: "is_one_of", label: "is one of" },
  { value: "is_not_one_of", label: "is not one of" },
];

interface FilterConditionRowProps {
  condition: FilterCondition;
  title: string;
  filterOptions: { label: string; value: string }[];
  icon?: React.ComponentType<{ className?: string }>;
  onUpdate: (updates: Partial<FilterCondition>) => void;
  onRemove: () => void;
  canRemove: boolean;
}

export function FilterConditionRow({
  condition,
  title,
  filterOptions,
  icon: Icon,
  onUpdate,
  onRemove,
  canRemove,
}: FilterConditionRowProps) {
  const [valuePopoverOpen, setValuePopoverOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const isMultiValue =
    condition.operator === "is_one_of" ||
    condition.operator === "is_not_one_of";

  const selectedValues = Array.isArray(condition.value)
    ? condition.value
    : condition.value
      ? [condition.value]
      : [];

  const toggleValue = (value: string) => {
    if (isMultiValue) {
      const currentValues = Array.isArray(condition.value)
        ? condition.value
        : [];
      const newValues = currentValues.includes(value)
        ? currentValues.filter((v) => v !== value)
        : [...currentValues, value];
      onUpdate({ value: newValues });
    } else {
      onUpdate({ value });
      setValuePopoverOpen(false);
    }
  };

  const filteredOptions = filterOptions.filter((option) =>
    option.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayValue = () => {
    if (selectedValues.length === 0) return "Select Value";
    if (isMultiValue && selectedValues.length > 1) {
      return `${selectedValues.length} selected`;
    }
    const option = filterOptions.find((o) => o.value === selectedValues[0]);
    return option?.label ?? selectedValues[0];
  };

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-background p-2">
      {/* Field Display */}
      <div className="flex min-w-[140px] items-center gap-2 rounded-md border border-border bg-muted px-3 py-2">
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
        <span className="text-sm">{title}</span>
      </div>

      {/* Operator Select */}
      <Select
        value={condition.operator}
        onValueChange={(value: FilterOperator) => {
          const isNewMultiValue =
            value === "is_one_of" || value === "is_not_one_of";
          const isOldMultiValue =
            condition.operator === "is_one_of" ||
            condition.operator === "is_not_one_of";

          if (isNewMultiValue && !isOldMultiValue) {
            // Converting to multi-value
            onUpdate({
              operator: value,
              value: condition.value ? [condition.value as string] : [],
            });
          } else if (!isNewMultiValue && isOldMultiValue) {
            // Converting from multi-value
            const currentValues = condition.value as string[];
            onUpdate({
              operator: value,
              value: currentValues.length > 0 ? currentValues[0] : "",
            });
          } else {
            onUpdate({ operator: value });
          }
        }}
      >
        <SelectTrigger className="h-9 w-[140px] border-border bg-background text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="border-border bg-background">
          {OPERATORS.map((op) => (
            <SelectItem
              key={op.value}
              value={op.value}
              className="hover:bg-accent"
            >
              {op.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Value Selector */}
      <Popover open={valuePopoverOpen} onOpenChange={setValuePopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="flex h-9 flex-1 justify-between border-border bg-background text-sm hover:bg-accent"
          >
            <span className="truncate">{displayValue()}</span>
            <span className="ml-2 text-muted-foreground">▼</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[280px] rounded-lg border border-border bg-background p-0"
          align="start"
        >
          <Command className="bg-background">
            <div className="border-b border-border px-3 py-2">
              <div className="flex items-center gap-2 rounded-md bg-muted px-2 py-1.5">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
            </div>
            <CommandList className="max-h-[240px] overflow-y-auto">
              {filteredOptions.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  No results found
                </div>
              ) : (
                <div className="p-2">
                  {filteredOptions.map((option) => {
                    const isSelected = selectedValues.includes(option.value);
                    return (
                      <button
                        key={option.value}
                        onClick={() => toggleValue(option.value)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent",
                          isSelected && "bg-accent"
                        )}
                      >
                        {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
                        <span className="flex-1 text-left">
                          {option.label}
                        </span>
                        {isMultiValue && isSelected && (
                          <span className="text-primary">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Remove Button */}
      {canRemove && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="h-9 w-9 p-0 hover:bg-accent"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

