import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface DropdownProps {
    heading: string,
    children : React.ReactNode
}

export default function Dropdown({
    heading,
    children
} : DropdownProps) {
    const [dropdownToggle,setDropdownToggle] = useState<boolean>(false);
    return (
        <div className={`card flex flex-col`}>
            <div className="flex justify-between gap-4 items-center relative cursor-pointer" onClick={() => setDropdownToggle(!dropdownToggle)}>
                <p className="capitalize">{heading}</p>
                <ChevronDown size={32} color="#FF3131" className={`duration-300 ease-in-out ${dropdownToggle ? "rotate-180" : ""}`} />
                <hr className={`absolute bg-secondary bottom-[-4px] w-full bg-red-200 w-full h-[2px] ${dropdownToggle ? "opacity-100" : "opacity-0"} duration-300 ease-in-out`} />
            </div>
            <div className={`flex flex-col gap-4 duration-300 ease-in-out ${!dropdownToggle ? 'max-h-0 overflow-hidden' : "mt-4"}`}>
                {children}
            </div>
        </div>
    )
}