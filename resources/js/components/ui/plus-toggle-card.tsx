import { Minus, Plus } from "lucide-react";
import ActionBtn from "./action-btn";
import React from "react";

interface PlusToggleCard {
    setToggle: () => void,
    isToggled: boolean,
    text: string,
    removeObject?: () => void
}

export default function PlusToggleCard({
    text,
    setToggle,
    isToggled,
    removeObject
}: PlusToggleCard) {
    return (
        <div className="card flex justify-between items-center cursor-pointer" onClick={setToggle}>
            <p className="first-letter:capitalize text-xs">{text}</p>
            <div className="flex items-center gap-4">
                {!isToggled ? <Plus size={32} color="#FF3131" /> : <Minus size={32} color="#FF3131" />}
                {removeObject ? <ActionBtn text="usuń"
                    action={(e?: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
                        e!.stopPropagation();
                        removeObject()
                    }}
                    className="h-4 flex items-center"
                /> : null}
            </div>
        </div>
    )
}