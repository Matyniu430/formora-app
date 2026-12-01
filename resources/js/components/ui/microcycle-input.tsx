import React from "react"
import Input, { InputProps } from "./input";

interface MicrocycleInputProps {
    setMicrocyclesAmount: (value: string) => void,
    value: number
}

export default function MicrocycleInput({
    setMicrocyclesAmount,
    value
} : MicrocycleInputProps) {
    const input: InputProps = {
        heading: "czas trwania mezocyklu",
        placeholder: "czas w tygodniach - 1, 2, 3...",
        value: `${value}`,
        ref: React.createRef<HTMLInputElement>(),
        type: "number",
        err: null
    }
  
    return (
        <Input
            heading={input.heading}
            placeholder={input.placeholder}
            value={input.value}
            ref={input.ref}
            type={input.type}
            setValue={(value: string) => {console.log(value);setMicrocyclesAmount(value)}}
            err={input.err}
        />
    )
}