import { useEffect, useState } from "react";

type DayItemT<T> = T & {dayIndex: number};

interface UseDayFilterProps<DayItemT> {
    initialItems: DayItemT[],
}

export function useDayFilter<T>({
    initialItems
} : UseDayFilterProps<DayItemT<T>>) {
    const [items, setItems] = useState<DayItemT<T>[]>(initialItems);
    const [listCurrentIndex, setListCurrentIndex] = useState<number>(-1);
    var days: number[] = [];
    initialItems.map((e: DayItemT<T>) => {
        if (!days.includes(e.dayIndex)) days.push(e.dayIndex);
    })
    console.log(initialItems);
    useEffect(() => {
        let itemsArr = [];
        itemsArr = initialItems.map(e => {
            if (e.dayIndex === days[listCurrentIndex === -1 ? 0 : listCurrentIndex]) return e;
            return null
        }).filter(e => e !== null);
        setItems(itemsArr);
    }, [listCurrentIndex]);

    return {
        items,
        listCurrentIndex,
        setListCurrentIndex,
        days
    }
}