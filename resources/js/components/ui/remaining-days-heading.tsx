import Ping from "./ping";

interface RemainingDaysHeadingProps {
    remainingDays: number,
    leftHeading: string,
    rightHeading:string
}

export default function RemainingDaysHeading({
    remainingDays,
    leftHeading,
    rightHeading
} : RemainingDaysHeadingProps) {
    return (
        <div className="flex justify-between items-start">
            {remainingDays === 0 ? <div className="flex items-center gap-4">
                <Ping />
                <p>Aktualizuj</p>
            </div> :
                <p className="max-w-[50%]">{leftHeading} {remainingDays}</p>
            }
            <p className="card-heading text-right">{rightHeading}</p>
        </div>
    )
}