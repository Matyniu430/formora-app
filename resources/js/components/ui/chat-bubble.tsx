import Modal from "@/layouts/app/modal";
import { useState } from "react"
import { createPortal } from "react-dom";

interface ChatBubbleProps {
    dir?: "left" | "right",
    name?: string,
    isFile: boolean,
    content: string
}

export default function ChatBubble({ dir, name, content, isFile }: ChatBubbleProps) {
    const [imgModalToggle, setImgModalToggle] = useState<boolean>(false);
    const imgPreviewModal = <Modal heading={'podgląd obrazu'} setModalToggle={() => { setImgModalToggle(false) }}>
        <img src={content} />
    </Modal>
    return (
        <>
            {isFile && imgModalToggle === true ?
                <>
                    {createPortal(imgPreviewModal, document.body)}
                </>
                : null
            }
            <div className={`flex flex-col ${dir === "right" ? "items-end" : ''}`}>
                {name ? <p className="card-heading text-xs mb-2">{name}</p> : null}
                <div onClick={() => { isFile ? setImgModalToggle(true) : null }} className={`card ${isFile ? 'cursor-pointer' : ''} max-w-[80%] w-[fit-content] shadow-xs break-all p-2 ${dir === "right" ? "bg-card-secondary border-none text-white" : ""}`}>
                    {isFile ? <img src={content} className="max-h-48" /> : <p className="text-xs font-[family-name:var(--font-agrandir)]">{content}</p>}
                </div>
            </div>
        </>
    )
}