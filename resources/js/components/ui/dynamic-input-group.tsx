import Input, { FileInputProps, InputProps, NonFileInputProps } from "./input";

interface DynamicInputGroupProps {
    inputs: InputProps[]
}

export default function DynamicInputGroup({
    inputs
}: DynamicInputGroupProps) {
    return (
        <>
            {
                inputs.map((inp, i) => {
                    const isFile = inp.type === "file";
                    const commonProps = {
                        heading: inp.heading,
                        placeholder: inp.placeholder,
                        value: inp.value,
                        ref: inp.ref,
                        err: inp.err,
                        type: inp.type,
                        disabled: inp.disabled,
                        ...(isFile ? { setFile: inp.setFile, mimeType: inp.mimeType } : {})
                    };

                    return inp.type === "file" ? (
                        <Input
                            key={`${inp} ${i}`}
                            {...commonProps as FileInputProps}
                        />
                    ) : (
                        <Input key={`${inp} ${i}`} {...commonProps as NonFileInputProps} />
                    );
                })
            }
        </>
    )
}