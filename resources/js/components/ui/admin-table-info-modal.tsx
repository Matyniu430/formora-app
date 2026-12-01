import Modal from "@/layouts/app/modal"
import AdminTableActionBtn from "./admin-table-action-btn"
import InputLikeContainer from "./input-like-container"
import { AdminTableSetModalToggle } from "@/types/admin"

interface AdminTableInfoModalProps {
    setModalToggle: AdminTableSetModalToggle,
    name: string,
    modalIndex: number | null,
    info: string,
    index: number,
    type: "instructions" | "effects" | "howToUse" | "description" | "details",
    heading: string
}

export default function AdminTableInfoModal({
    setModalToggle,
    name,
    modalIndex,
    info,
    index,
    type,
    heading
}: AdminTableInfoModalProps) {
    return (
        <>
            <AdminTableActionBtn text="zobacz" action={() => { setModalToggle(type, index) }} />
            {modalIndex === index ?
                <Modal
                    setModalToggle={() => { setModalToggle(type, null) }}
                    heading={`${name} - ${heading}`}
                >
                    <InputLikeContainer heading={heading}>
                        <div className="card">
                            <p>{info}</p>
                        </div>
                    </InputLikeContainer>
                </Modal> :
                null}
        </>
    )
}