interface EngagedMusclesListProps {
    heading: string,
    list: string[]
}

export default function EngagedMusclesList({ heading, list }: EngagedMusclesListProps) {
    return (
        <div className="flex flex-col min-sm:items-end gap-2">
            <p className="card-heading min-lg:text-right">{heading}</p>
            <div className="flex flex-col engaged-muscles-list max-h-[calc(2rem+2px)] overflow-y-auto gap-56 min-sm:items-end">
                {list.map((m, i) => (
                    <p className="text-xs card p-2 shadow-none max-w-[fit-content] text-nowrap" key={`${m} ${i}`}>{m}</p>
                ))}
            </div>
        </div>
    )
}