import { createPortal } from "react-dom"
import ModalBackgroundBlur from "./modal-background-blur"

interface ModalsStackModal {
    children: React.ReactNode,
    setModalStackToggle: React.Dispatch<React.SetStateAction<boolean | null>>
}

export default function ModalsStackModal({ children, setModalStackToggle }: ModalsStackModal) {
    return (
        <div className={`modals-stack z-[997] flex max-lg:flex-col fixed left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 gap-8`}>
            {children}
            {createPortal(
                <ModalBackgroundBlur onClick={() => { setModalStackToggle(null) }} />,
                document.body
            )}
        </div>
    )
}