import { SetStateAction } from "react"
import ActionBtn from "./action-btn"

interface InfoPopup {
    msg: string,
    setIsMsgClosed: React.Dispatch<SetStateAction<boolean>>,
    isChildren?: boolean
}

export default function InfoPopup({
    msg,
    setIsMsgClosed,
    isChildren
} : InfoPopup) {
    return (
        <div className={`${!isChildren ? 'absolute top-0 z-[201] right-0' : ''} card bg-[#FF3131] text-white max-w-72`}>
            <span dangerouslySetInnerHTML={{ __html: msg }}></span>
            <br />
            <ActionBtn text="Zamknij" action={() => { setIsMsgClosed(true) }} />
        </div>
    )
}