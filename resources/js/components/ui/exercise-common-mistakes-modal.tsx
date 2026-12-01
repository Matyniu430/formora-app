import Modal from "@/layouts/app/modal";
import InputLikeContainer from "./input-like-container";
import VideoCard from "./video-card";
import { AdminExerciseMistake } from "@/types/admin/exercise";
import { ExerciseMistake } from "@/types";
import PlusToggleCard from "./plus-toggle-card";
import { useState } from "react";

interface ExerciseMistakesModalProps {
    setModalToggle: () => void,
    heading: string,
    mistakes: (AdminExerciseMistake | ExerciseMistake)[],
    isAdmin?: boolean
}

export default function ExerciseMistakesModal({
    heading,
    setModalToggle,
    mistakes,
    isAdmin
}: ExerciseMistakesModalProps) {
    mistakes = isAdmin ? mistakes as AdminExerciseMistake[] : mistakes as ExerciseMistake[];
    const [currentMistakeToggleIndex, setCurrentMistakeToggleIndex] = useState<number | null>(0);
    return (
        <Modal
            setModalToggle={setModalToggle}
            heading={heading}
        >
            {mistakes.map((m, i) => {
                const videosArr = [{
                    heading: "film złej techniki",
                    src: isAdmin ? (m as AdminExerciseMistake).badTechniqueVideoFileSource : (m as ExerciseMistake).badTechniqueVideoUrl as string
                }, {
                    heading: "film prawidłowej techniki",
                    src: isAdmin ? (m as AdminExerciseMistake).correctTechniqueVideoFileSource : (m as ExerciseMistake).correctTechniqueVideoUrl as string
                }]
                return (
                    <div key={`${m.name}-${i}`} className="flex flex-col gap-4">
                        <PlusToggleCard
                            setToggle={() => { currentMistakeToggleIndex === i ? setCurrentMistakeToggleIndex(null) : setCurrentMistakeToggleIndex(i) }}
                            isToggled={currentMistakeToggleIndex === i}
                            text={`błąd ${i + 1} - ${m.name}`}
                        />
                        <div className={`${currentMistakeToggleIndex !== i ? 'hidden' : ''} flex flex-col card gap-4 card`}>
                            {[
                                { heading: "nazwa", content: m.name },
                                { heading: "szczegóły", content: m.details },
                            ].map(({ heading, content }) => (
                                <InputLikeContainer key={heading} heading={heading}>
                                    <div className="card">
                                        <p>{content}</p>
                                    </div>
                                </InputLikeContainer>
                            ))}

                            {videosArr.map((v, i) => (
                                <InputLikeContainer key={`${v} ${i}`} heading={v.heading}>
                                    <VideoCard src={v.src} />
                                </InputLikeContainer>
                            ))}
                        </div>
                    </div>
                )
            })}
        </Modal>
    )
}