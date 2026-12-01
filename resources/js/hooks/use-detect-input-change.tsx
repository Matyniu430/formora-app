import { useState } from "react";

export function useDetectInputChange(ref: React.RefObject<any>): boolean {
    const [hasChanged,setHasChanged] = useState<boolean>(false);
    const detectInputChange = () => {
        setHasChanged(true);
    }
    if (ref.current) {
        const inputs = ref.current.querySelectorAll('input');

        for (const input of inputs) {
            input.addEventListener("change",detectInputChange);
        }
    }
    
    return hasChanged;
}