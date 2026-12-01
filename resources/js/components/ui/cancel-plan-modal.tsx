import Modal from "@/layouts/app/modal";
import ActionBtn from "./action-btn";

interface CancelPlanModalProps {
    setModalToggle:React.Dispatch<React.SetStateAction<boolean>>
}

export default function CancelPlanModal({setModalToggle} : CancelPlanModalProps) {
    return (
        <Modal heading="anuluj plan" setModalToggle={setModalToggle}>
            <p className="font-[family-name:var(--font-agrandir)] max-w-[70%] ">Czy na pewno chcesz anulować swój plan? Ta operacja spowoduje utratę dostępu do wszystkich funkcji premium.</p>
            <ActionBtn text="Tak, chcę przestać być lepszą wersją siebie" className="text-xs w-48 text-center" action={() => { }} />
        </Modal>
    )
}