import Modal from "@/layouts/app/modal";
import InputLikeContainer from "./input-like-container";
import VideoCard from "./video-card";
import { AdminTestExercise } from "@/types/admin/exercise";
import { BaseWeakLinkExercise } from "@/types/customer";

type BaseProps = {
    heading: string;
    setModalToggle: () => void;
};

type CustomerWeakLinkExercisesModalProps = BaseProps & {
    exercises: BaseWeakLinkExercise[];
    type: "customer";
};

type AdminWeakLinkExercisesModalProps = BaseProps & {
    exercises: AdminTestExercise[];
    type: "admin";
};

type WeakLinkExercisesModalProps =
    | CustomerWeakLinkExercisesModalProps
    | AdminWeakLinkExercisesModalProps;

export default function WeakLinkExercisesModal({
    exercises,
    setModalToggle,
    heading,
    type,
}: WeakLinkExercisesModalProps) {
    return (
        <Modal setModalToggle={setModalToggle} heading={heading}>
            {exercises.map((e) => {
                const isAdmin = type === "admin";
                const key = isAdmin ? (e as AdminTestExercise).id : (e as BaseWeakLinkExercise).name;

                return (
                    <div className="flex flex-col gap-4 card" key={key}>
                        <InputLikeContainer heading="nazwa">
                            <p>{e.name}</p>
                        </InputLikeContainer>

                        {isAdmin && (
                            <>
                                <InputLikeContainer heading="id">
                                    <p>{(e as AdminTestExercise).id}</p>
                                </InputLikeContainer>
                                <InputLikeContainer heading="cel">
                                    <p>{(e as AdminTestExercise).type}</p>
                                </InputLikeContainer>
                            </>
                        )}

                        <InputLikeContainer heading="film">
                            <VideoCard
                                src={
                                    isAdmin
                                        ? ((e as AdminTestExercise).videoFileSource as string)
                                        : ((e as BaseWeakLinkExercise).videoUrl as string)
                                }
                            />
                        </InputLikeContainer>

                        <InputLikeContainer heading="szczegóły">
                            <p>{e.details}</p>
                        </InputLikeContainer>
                    </div>
                );
            })}
        </Modal>
    );
}