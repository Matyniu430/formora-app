import Input, { InputProps } from "./input"

export type DishFilterInput = {
     input: InputProps;
        text: string
}

export interface DishFilterProps {
    filterInputs: DishFilterInput[]
}

export default function DishFilter({ filterInputs }: DishFilterProps) {
    return (
        <div className="flex justify-between gap-4">
            {filterInputs.map((inp, i) => (
                <div className="flex gap-4 items-center max-w-48 min-w-48" key={`${inp} ${i}`}>
                    <Input
                        className="max-w-16 min-w-16 h-6 max-h-6 text-center"
                        key={`${inp} ${i}`}
                        {...inp.input}
                    />
                    <p className="card-heading lowercase text-sm">{inp.text}</p>
                </div>
            ))}
        </div>
    )
}