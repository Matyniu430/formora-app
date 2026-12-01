interface ModalBackgroundBlurProps {
    onClick?: () => void
}

export default function ModalBackgroundBlur({
    onClick
}: ModalBackgroundBlurProps) {
    return (
        <div className="fixed modal-bg-blur left-0 z-[996] top-0 w-[100vw] h-[100vh] bg-black opacity-30 backdrop-blur-sm" onClick={onClick}>

        </div>
    )
}