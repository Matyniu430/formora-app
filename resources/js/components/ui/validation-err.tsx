import React, { useEffect } from "react"

interface ValidationErrProps {
    err: string | null,
    setErr: React.Dispatch<React.SetStateAction<string | null>>
}

export default function ValidationErr({ err,setErr }: ValidationErrProps) {
     useEffect(() => {
            if (err) {
                const tId = setTimeout(() => {
                    setErr(null);
                }, 3000);
                return () => clearTimeout(tId);
            }
        }, [err]);
    return (
        <div className={`card fixed z-[1000] max-w-[500px] top-0 left-1/2 text-white bg-card-secondary
            transform -translate-x-1/2 duration-300 ease-in-out
            ${err ? 'translate-y-32 opacity-100' : 'translate-y-0 opacity-0'}`}>
            {err}
        </div>
    )
}