
export interface OptionInputProps {
    heading: string,
    options: string[],
    selectedOptionIndexes: number[],
    setSelectedOptionIndexes: React.Dispatch<React.SetStateAction<number[]>> | ((value: number[]) => void)
    err: string | null,
    type: "single" | "multiple",
    isOptional?: boolean,
    isAlternateInputChildren?: boolean
}

export default function OptionInput({ heading, options, err, selectedOptionIndexes, setSelectedOptionIndexes, type,isAlternateInputChildren }: OptionInputProps) {
    const selectOption = (i: number) => {
        const selectedIndexesArr = type === "single" ? [] : [...selectedOptionIndexes];
        selectedIndexesArr.push(i);
        setSelectedOptionIndexes(selectedIndexesArr);
    }
    const removeOption = (i: number) => {
        const indexOfElToRemove = selectedOptionIndexes!.indexOf(i);
        const updatedIndexesArr = [...selectedOptionIndexes!];
        updatedIndexesArr.splice(indexOfElToRemove, 1);
        setSelectedOptionIndexes(updatedIndexesArr);
    }
    return (
        <div className="">
            {!isAlternateInputChildren ? <p className="card-heading">{heading}</p> : null}
            <div className={`card grid grid-cols-[1fr_1fr] overflow-y-auto flex items-center gap-4 h-24 w-full mt-2 ${err ? "border-card-secondary" : ""}`}>
                {options.map((o, i) => {
                    const isOptionSelected = typeof(selectedOptionIndexes.find(v => v === i)) === "number" ? true : false;
                    return (
                        <div onClick={() => {
                            if (isOptionSelected) {
                                removeOption(i);
                                return;
                            }
                            selectOption(i);
                        }} className={`card option-input flex justify-center shadow-none items-center cursor-pointer ${isOptionSelected ? "bg-card-secondary" : ""}`} key={`${o} ${i}`}>
                            <p className={`capitalize text-xs ${isOptionSelected ? 'text-white' : ''}`}>{o}</p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}