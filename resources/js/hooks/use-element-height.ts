
import { useEffect, useRef, useState } from "react";

export function useElementHeight<T extends HTMLElement>() {
    const ref = useRef<T | null>(null);
    const [height, setHeight] = useState<number>(0);

    useEffect(() => {
        function updateHeight() {
            if (ref.current) {
                setHeight(ref.current.offsetHeight);
            }
        }

        updateHeight();

        window.addEventListener("resize", updateHeight);
        return () => window.removeEventListener("resize", updateHeight);
    }, []);

    return { ref, height };
}