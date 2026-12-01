
import { useEffect, useState } from 'react';

interface UseFilteredListProps<T> {
    initialItems: T[],
    filteredItems: T[],
    filterFn: (arr: T[],searchValue:string) => T[],
    searchValue: string
}

export function useFilteredList<T>({
    initialItems,
    filteredItems,
    filterFn,
    searchValue
} : UseFilteredListProps<T>) : T[] {
    const [items,setItems] = useState<T[]>(initialItems);
    useEffect(() => {
        setItems(filterFn(filteredItems, searchValue));
    }, [filteredItems]);
    useEffect(() => {
        setItems(filterFn(initialItems,searchValue));
    },[initialItems]);
    useEffect(() => {
        setItems(filterFn(initialItems,searchValue));
    },[searchValue]);
    return items
}