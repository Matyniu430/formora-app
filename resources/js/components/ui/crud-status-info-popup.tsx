import { SetCrudInfo } from "@/types";
import { useEffect, useState } from "react"

interface CrudStatusInfoPopupProps {
    info: string | undefined,
    setInfo: SetCrudInfo
}

export default function CrudStatusInfoPopup({ info, setInfo }: CrudStatusInfoPopupProps) {
    const [isVisible, setIsVisible] = useState<boolean>(false);
    useEffect(() => {
        if (info) {
            setIsVisible(true);
            const hideTimeout = setTimeout(() => {
                setIsVisible(false);
                const clearInfoTimeout = setTimeout(() => {
                    setInfo(undefined);
                }, 300);
                return () => clearTimeout(clearInfoTimeout);
            }, 2700);
            return () => clearTimeout(hideTimeout);
        }
    }, [info]);
    return (
        <div className={`absolute duration-300 card flex items-center justify-center ${isVisible ? 'right-0' : 'right-[-32em]'} top-0 bg-[#FF3131] min-h-16`}>
            <p className="text-white">{info}</p>
        </div>
    )
}