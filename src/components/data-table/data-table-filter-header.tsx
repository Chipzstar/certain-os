import type { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown, Filter, X, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Input } from "~/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { type RemixiconComponentType as RemixIcon } from "@remixicon/react";

interface DataTableFilterHeaderProps<TData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
  filterOptions?: { label: string; value: string }[];
  icon?: LucideIcon | RemixIcon;
}

export function DataTableFilterHeader<TData, TValue>({
  column,
  title,
  className,
  filterOptions,
  icon: Icon,
}: DataTableFilterHeaderProps<TData, TValue>) {
  const [filterValue, setFilterValue] = useState<string>(
    (column.getFilterValue() as string) ?? "",
  );
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const isFiltered = column.getIsFiltered();

  function handleFilterChange(value: string) {
    setFilterValue(value);
    column.setFilterValue(value || undefined);
  }

  function clearFilter() {
    setFilterValue("");
    column.setFilterValue(undefined);
    setIsFilterOpen(false);
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Sort dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="data-[state=open]:bg-accent -ml-3 h-8"
          >
            <div className="flex items-center gap-2">
              {Icon && <Icon className="h-4 w-4 text-gray-500" />}
              <span>{title}</span>
            </div>
            {column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-4 w-4" />
            ) : column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-4 w-4" />
            ) : (
              <ChevronsUpDown className="ml-2 h-4 w-4" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
            <ArrowUp className="mr-2 h-4 w-4" />
            Asc
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
            <ArrowDown className="mr-2 h-4 w-4" />
            Desc
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
            Hide
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Filter button */}
      <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <Tooltip open={isFilterOpen ? false : undefined}>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-6 w-6",
                  isFiltered && "bg-primary/10 text-primary",
                )}
              >
                <Filter className="h-3.5 w-3.5" />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Add Filter</p>
          </TooltipContent>
        </Tooltip>
        <PopoverContent className="w-64" align="start" onOpenAutoFocus={(e) => e.preventDefault()}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-sm">Filter {title}</h4>
              {isFiltered && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilter}
                  className="h-7 px-2 text-xs"
                >
                  <X className="mr-1 h-3 w-3" />
                  Clear
                </Button>
              )}
            </div>
            {filterOptions ? (
              <div className="space-y-2">
                {filterOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={
                      filterValue === option.value ? "default" : "outline"
                    }
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      handleFilterChange(option.value);
                      setIsFilterOpen(false);
                    }}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            ) : (
              <Input
                placeholder={`Filter ${title.toLowerCase()}...`}
                value={filterValue}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="h-9"
                autoFocus
              />
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}


