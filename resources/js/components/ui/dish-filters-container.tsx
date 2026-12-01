import { ChevronDown } from "lucide-react";
import { useState } from "react"

interface DishFiltersContainerProps {
    children: React.ReactNode,
    heading: string
}

export default function DishFiltersContainer({ children,heading }: DishFiltersContainerProps) {
    const [toggle, setToggle] = useState<boolean>(false);
    return (
        <>
            <div className="flex justify-between items-center cursor-pointer" onClick={() => {setToggle(!toggle)}}>
                <p className="capitalize">{heading}</p>
                <ChevronDown size={32} className={`${toggle ? 'rotate-180' : 'rotate-0'} duration-300`} color="#FF3131"/>
            </div>
            <div className={`flex flex-col gap-4 ${toggle ? "h-[auto] pb-4" : 'h-[0px]'} overflow-auto ease-in-out duration-300`}>
                {children}
            </div>
        </>
    )
}