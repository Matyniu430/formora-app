import { debounce } from "@/utils/misc";

interface UpsertUserTrainingExerciseInputProps {
    heading: string,
    setValue: (value: number | null) => void;
    value: number | null
}

export default function UpsertUserTrainingExerciseInput({
    heading,
    setValue,
    value
} : UpsertUserTrainingExerciseInputProps) {
    const handleInputValueChange = debounce((value : string) => {
        let convertedValue : number | null = parseInt(value);
        if (isNaN(convertedValue)) {
            convertedValue = null;
        }
        setValue(convertedValue);
    },300);
    return (
        <div className="flex items-center gap-4">
            <p className="first-letter:capitalize">{heading}</p>
            <label className="card p-0 h-8 w-8 flex items-center">
                <input defaultValue={value ? value : ""} type="number" className="w-8 text-center h-8" onChange={(e) => handleInputValueChange(e.target.value)}/>
            </label>
        </div>
    )
}