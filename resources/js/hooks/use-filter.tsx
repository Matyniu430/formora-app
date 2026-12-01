import { CurrentFilter } from "@/types";
import { filterItems } from "@/utils/modifiers";
import { useState } from "react";

export function useFilter<T>(initialItems: T[]) {
  const [filteredItems, setFilteredItems] = useState<T[]>(initialItems);
  const [currentFilters, setCurrentFilters] = useState<CurrentFilter[]>([]);

  const applyFilter = (key: string, value: string) => {
    const result = filterItems({
      key,
      value,
      filters: currentFilters,
      arr: initialItems
    });

    setCurrentFilters(result.filters);
    setFilteredItems(result.items);
  };

  return {
    filteredItems,
    applyFilter
  };
}