import SearchBar from "./search-bar";
import React, { useRef } from "react";
import { Check } from "lucide-react";

export type SearchBarModalItemT = {
    heading: string,
    id: number,
    isFullyFetched: boolean
}

interface SearchModalProps {
    addedItems: SearchBarModalItemT[],
    setAddedItems: (ex: SearchBarModalItemT, selectedIndex: number) => void,
    setSearchValue: React.Dispatch<React.SetStateAction<string>>,
    items: SearchBarModalItemT[],
    searchValue: string
}

export default function SearchModal({
    addedItems,
    setAddedItems,
    setSearchValue,
    items,
    searchValue
}: SearchModalProps) {
    const searchBarRef = useRef<HTMLInputElement>(null);
    const arr = addedItems.length > 0 ? addedItems : items;
    return (
        <div className="card">
            <SearchBar
                placeholder="szukaj..."
                ref={searchBarRef}
                defaultValue={searchValue}
                setValue={setSearchValue}
            />
            <div className="flex flex-col gap-4 mt-4">
                {arr.map((e, i) => {
                    const addedExercise = addedItems.find(ex => ex.id === e.id);
                    let addedExerciseIndex: number = -1;
                    if (addedExercise) {
                        addedExerciseIndex = items.findIndex(ex => ex.id === addedExercise.id);
                    }
                    return (
                        <React.Fragment key={`${e} ${i}`}>
                            <div className="flex justify-between items-center" key={`${e} ${i}`}>
                                <div className="card h-8 w-8 flex justify-center items-center cursor-pointer" onClick={() => setAddedItems(e, addedExerciseIndex !== -1 ? addedExerciseIndex : i)}>
                                    {addedExercise ? <Check size={24} className="min-w-6" color="#FF3131" /> : null}
                                </div>
                                <p className="text-xs max-w-[60%] text-right">{e.heading}</p>
                            </div>
                            {i !== arr.length - 1 ? <hr /> : null}
                        </React.Fragment>
                    )
                })}
            </div>
        </div>
    )
}