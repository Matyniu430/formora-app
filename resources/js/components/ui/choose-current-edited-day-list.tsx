
interface ChooseCurrentEditedDayListProps {
    blockedDaysIndexes: number[],
    currentDayIndex: number,
    setCurrentDayIndex: (val: number) => void;
}

export default function ChooseCurrentEditedDayList({
    blockedDaysIndexes,
    currentDayIndex,
    setCurrentDayIndex
}: ChooseCurrentEditedDayListProps) {

    return (
        <div>
            <p className="card-heading">Dzień</p>
            <div className="flex justify-between mt-2 gap-4">
                {new Array(7).fill(0).map((n, i) => {
                    const isBlocked = typeof (blockedDaysIndexes.find(ind => ind === i)) === "number" ? true : false
                    return (
                        <div onClick={() => { !isBlocked ? setCurrentDayIndex(i) : null }} className={`card w-8 h-8 flex items-center justify-center 
                        ${isBlocked ? "cursor-not-allowed" : "cursor-pointer"} ${currentDayIndex === i ? "bg-card-secondary text-white" : ""}`} key={`${n} ${i}`}>
                            <p>{i + 1}</p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}