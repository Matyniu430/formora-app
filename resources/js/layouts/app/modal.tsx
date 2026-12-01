import ModalBackgroundBlur from "@/components/ui/modal-background-blur";
import { detectOutsideClick } from "@/utils/listeners";
import { CircleX } from "lucide-react";
import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
    children: React.ReactNode,
    heading: string,
    setModalToggle?: React.Dispatch<React.SetStateAction<boolean>>,
    subHeading?: string,
    isFixed?: boolean,
}

export default function Modal({ children, heading, setModalToggle,subHeading,isFixed }: ModalProps) {
    const divRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        setModalToggle ? detectOutsideClick(divRef, setModalToggle) : null;
    }, []);

    return (

        <div ref={divRef} className={`card modal z-[997] lg:min-w-[400px] lg:max-w-[700px] max-lg:w-[calc(100vw-32px)] max-lg:max-w-[600px] max-h-[80vh] overflow-y-scroll flex flex-col bg-white ${isFixed !== false ? 'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2' : ''} gap-4`}>
            <div className="flex justify-between items-center gap-4">
                <p className="capitalize">
                    {heading}
                    {subHeading? <span className="card-heading text-xs mt-2 block">{subHeading}</span> : null}
                </p>
                {setModalToggle ? <CircleX size={32} color="#FF3131" className="cursor-pointer" onClick={(e) => { e.stopPropagation();setModalToggle(false) }} /> : null}
            </div>
            {children}
            {setModalToggle ? createPortal(
                <ModalBackgroundBlur/>,
                document.body
            ) : null}
        </div>

    )
}