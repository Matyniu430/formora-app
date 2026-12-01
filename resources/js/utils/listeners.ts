import { RefObject } from "react";

export function detectOutsideClick(ref: RefObject<any>, setToggle: React.Dispatch<React.SetStateAction<boolean>>) {
    function handleClickOutside(event: MouseEvent) {
        if (ref.current && !ref.current.contains(event.target as Node)) {
            setToggle(false);
        }
    }

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
}
