import { Pagination } from "@/types"
import { useEffect, useRef, useState } from "react";

interface PaginatorProps {
    pagination: Pagination
}

export default function Paginator({
    pagination
}: PaginatorProps) {
    const currPage = pagination.currentPage;
    const lastPage = pagination.lastPage;
    const inputRef = useRef<HTMLInputElement>(null);
    const pageCardClassName = "card cursor-pointer max-w-[fit-content] px-3 py-1";
    const [selectedPage, setSelectedPage] = useState<number>(pagination.currentPage);
    useEffect(() => {
        if (inputRef.current) {
            const detectInputEnter = (e: KeyboardEvent) => {
                if (e.key === "Enter") {
                    if (!isNaN(parseInt(inputRef.current!.value)))
                        setSelectedPage(parseInt(inputRef.current!.value));
                }
            }
            inputRef.current.addEventListener('keydown', detectInputEnter);
            return () => inputRef.current?.removeEventListener('keydown', detectInputEnter);
        }
    }, [])
    useEffect(() => {
        if (selectedPage !== currPage) {
            window.location.href = `${window.location.origin}${window.location.pathname}?page=${selectedPage}`;
        }
    }, [selectedPage]);
    return (
        <div className="flex flex-col gap-2">
            <p className="card-heading">Strony</p>
            <div className="flex gap-4">
                {currPage !== 1 ? <div className={pageCardClassName} onClick={() => setSelectedPage(1)}>1</div> : null}
                <input className={`${pageCardClassName} text-center cursor-text`} placeholder="podaj numer strony" type="number" ref={inputRef} onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (value > lastPage) {
                        inputRef.current!.value = `${lastPage}`;
                    }
                }} />
                {currPage !== lastPage ? <div className={pageCardClassName} onClick={() => { setSelectedPage(lastPage) }}>{lastPage}</div> : null}
            </div>
        </div>
    )
}