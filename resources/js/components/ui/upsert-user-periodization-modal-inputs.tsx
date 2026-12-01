import { OptionInputPropsPartial, OptionInputState } from "@/types"
import OptionInput from "./option-input"
import Input, { NonFileInputProps } from "./input"

interface UpsertUserPeriodizationModalInputsProps {
    optionInputs: OptionInputPropsPartial[];
    dateInputs: NonFileInputProps[];
    optionInputStates: OptionInputState[];
}

export default function UpsertUserPeriodizationModalInputs({
    optionInputs,
    dateInputs,
    optionInputStates,
}: UpsertUserPeriodizationModalInputsProps) {
    return (
        <>
            {dateInputs.map((inp, i) => (
                <Input
                    key={`${inp} ${i}`}
                    heading={inp.heading}
                    ref={inp.ref}
                    type={inp.type}
                    err={inp.err}
                    setValue={inp.setValue}
                    value={inp.value}
                    placeholder={inp.placeholder}
                />
            ))}

            {optionInputs.map((input, i) => (
                <OptionInput
                    key={input.heading}
                    heading={input.heading}
                    err={input.err}
                    options={input.options}
                    selectedOptionIndexes={optionInputStates[i].selected}
                    setSelectedOptionIndexes={optionInputStates[i].setSelected}
                    type={input.type!}
                />
            ))}
        </>
    );
}