import { detectOutsideClick } from "@/utils/listeners";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react"

interface DropdownBtnProps {
    initialValue: string,
    list: string[],
    setListIndex: (value: number) => void,
    selectedIndex: number,
    width?: string
}

export default function DropdownBtn(
    {
        list,
        setListIndex,
        width,
        initialValue,
        selectedIndex
    }:
        DropdownBtnProps) {
    const [dropdownToggle, setDropdownToggle] = useState<boolean>(false);
    const divRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        detectOutsideClick(divRef, setDropdownToggle);
    }, [])
    return (
        <div ref={divRef} className={`${width ? width : ''} btn relative duration-300 ${dropdownToggle ? 'rounded-b-none' : ''}`} onClick={() => { setDropdownToggle(!dropdownToggle); }}>
            <div className="flex items-center gap-4 w-full justify-between">
                <p className="text-white capitalize text-nowrap overflow-x-auto dropdown-btn-text">{initialValue}</p>
                <ChevronDown size={24} color="white" className={`duration-300 min-w-[24px] ${dropdownToggle ? "rotate-180" : ""} `} />
            </div>
            {list.map((l, i) => {
                return (
                    <div
                        key={`${l} ${i}`}
                        style={{
                            top: `${dropdownToggle ? `${(i + 1) * 100}%` : 0}`,
                            opacity: `${dropdownToggle ? 1 : 0}`,
                            pointerEvents: `${!dropdownToggle ? "none" : "auto"}`
                        }}
                        className={`duration-300 z-[998] ease-in-out absolute btn w-[calc(100%+2px)] left-[-1px] ${i === list.length - 1 ? "rounded-t-none" : ""} ${i !== list.length - 1 ? 'rounded-none' : ''} `}
                        onClick={(e) => {
                            e.stopPropagation();
                            selectedIndex === i ? setListIndex(-1) : setListIndex(i);
                            setDropdownToggle(false);
                        }}
                    >
                        <p className="text-white capitalize text-nowrap overflow-x-auto dropdown-btn-text">{l} {i === selectedIndex ? "- wybrane" : ""}</p>
                    </div>
                )
            })}
        </div>
    )
}
