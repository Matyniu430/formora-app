import Input from "./input";

interface SearchBarProps {
    placeholder:string,
    setValue: React.Dispatch<React.SetStateAction<string>>,
    defaultValue?: string
    ref: React.RefObject<any>,
}

export default function SearchBar({placeholder,setValue,defaultValue,ref} : SearchBarProps) {
    return (
        <Input
            heading="Szukaj"
            placeholder={placeholder}
            setValue={setValue}
            type="text"
            err={null}
            ref={ref}
            value={defaultValue ? defaultValue : ""}
        />
    )
}