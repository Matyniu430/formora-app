import ActionBtn from "./action-btn";
import React from "react";

export interface AlternateInputProps {
    heading: string,
    placeholder: string,
    value: string,
    ref: React.RefObject<any>,
    err: string | null,
    btnText: string,
    action: () => void,
    toggle: boolean,
    type?: "text" | "number" | "password" | "date",
    isBlocked?: boolean,
    children?: React.ReactNode
}

export default function AlternateInput({ ...props }: AlternateInputProps) {
    return (
        <div>
            <div className="flex justify-between items-center">
                <p className="card-heading">{props.heading}</p>
                <ActionBtn className="h-4 text-xs flex justify-center items-center" text={props.btnText} action={props.action} />
            </div>
            <>
                {props.children ?
                    props.children :
                    <input
                        ref={props.ref}
                        type={props.type ? props.type : "number"}
                        defaultValue={props.value ? props.value : ""}
                        disabled={!props.toggle ? true : false}
                        className={`${!props.toggle ? "cursor-not-allowed" : ""} card h-12 w-full mt-2 
                            ${props.err && !props.isBlocked ? "border-card-secondary" : ""} text-xs focus:outline-none placeholder:text-black`
                        }
                        required
                        placeholder={props.placeholder}
                    />
                }
                {props.err && !props.isBlocked ? <p className="font-[family-name:var(--font-agrandir)] mt-4 text-xs text-[#FF3131]">{props.err}</p> : null} </>
        </div>
    )
}