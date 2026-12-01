import AdminTableActionBtn from "./admin-table-action-btn"
import Modal from "@/layouts/app/modal"
import VideoCard from "./video-card"
import { AdminTableSetModalToggle } from "@/types/admin"

interface AdminTableMediaModalProps {
    modalIndex: number | null,
    setModalToggle: AdminTableSetModalToggle,
    name: string,
    index: number,
    type: "video" | "image",
    src: string
}

export default function AdminTableMediaModal({
    modalIndex,
    name,
    index,
    setModalToggle,
    type,
    src
}: AdminTableMediaModalProps) {
    return (
        <>
            <AdminTableActionBtn text="zobacz" action={() => { setModalToggle(type, index) }} />
            {modalIndex === index ?
                <Modal
                    setModalToggle={() => { setModalToggle(type, null) }}
                    heading={`${name} - ${type === "image" ? "obraz" : "film"}`}
                >
                    {type === "video" ? <VideoCard src={src}/> :
                        <div className="card">
                            <img src={src} />
                        </div>
                    }
                </Modal> :
                null}
        </>
    )
}