import { ExerciseMistake, InfoCircleType, RecipeT } from "@/types"
import InfoCircle from "./info-circle"
import ContentCardHeader from "./content-card-header"
import ContentCardVideo from "./video-content-card"
import ImageContentCard from "./image-content-card"
import ActionBtn from "./action-btn"
import { useState } from "react"
import { createPortal } from "react-dom"
import ExerciseMistakesModal from "./exercise-common-mistakes-modal"
import WeakLinkExercisesModal from "./admin-weak-links-exercises-preview-modal"
import { BaseWeakLinkExercise } from "@/types/customer"

interface BaseProps {
    index?: number,
    heading: string,
    infoCirclesItems?: InfoCircleType[],
    children: React.ReactNode,
    outerChildren?: React.ReactNode
}

interface DishProps extends BaseProps {
    recipe: RecipeT,
    imageUrl: string
}

interface ExerciseProps extends BaseProps {
    videoUrl: string,
    mistakes?: ExerciseMistake[],
    innerExercises?: undefined
}

type WeakLinkExerciseProps = BaseProps & {
    videoUrl: string,
    innerExercises: BaseWeakLinkExercise[],
    innerExercisesType: "test" | "exercise"
}

type ContentCardProps = DishProps | ExerciseProps | WeakLinkExerciseProps;

export default function ContentCard(props: ContentCardProps) {
    const { index, heading, infoCirclesItems, children, outerChildren } = props;
    var videoSrc = undefined;
    var imageSrc = undefined;
    var mistakes = 'mistakes' in props ? props.mistakes : undefined;
    var innerExercises = 'innerExercises' in props ? props.innerExercises : undefined;
    var innerExercisesType = 'innerExercisesType' in props ? props.innerExercisesType : undefined;
    if ('videoUrl' in props) {
        const { videoUrl } = props;
        videoSrc = videoUrl;
    }
    if ('imageUrl' in props) {
        const { imageUrl } = props;
        imageSrc = imageUrl;
    }

    const [modalToggle, setModalToggle] = useState<boolean>(false);
    const mistakesModal = mistakes !== undefined ? <ExerciseMistakesModal
        heading={`${props.heading} - błędy`}
        setModalToggle={() => { setModalToggle(false) }}
        mistakes={(props as ExerciseProps).mistakes!}
    /> : null;
    const weakLinkExercisesModal = innerExercises !== undefined ? <WeakLinkExercisesModal
        type="customer"
        exercises={innerExercises}
        setModalToggle={() => { setModalToggle(false) }}
        heading="ćwiczenia"
    /> : null;
    return (
        <div className="card pt-0 px-0 flex flex-col gap-4">
            <ContentCardHeader heading={heading} index={index} />
            <div className="px-4 flex flex-col gap-4">
                {videoSrc ?
                    <ContentCardVideo
                        videoCardChildren={
                            mistakes || weakLinkExercisesModal ?
                                <div>
                                    <ActionBtn className="h-2" action={() => { setModalToggle(true) }} text={mistakes ? "Błędy" : (innerExercisesType === "test" ? 'testy' : "ćwiczenia")} />
                                    {modalToggle ? createPortal(mistakes ? mistakesModal : weakLinkExercisesModal, document.body) : null}
                                </div> : undefined}
                        src={videoSrc}
                    >
                        {children}
                    </ContentCardVideo>
                    :
                    <ImageContentCard src={imageSrc!}>
                        {children}
                    </ImageContentCard>
                }
                {!innerExercises ? <hr /> : null}
                {infoCirclesItems ?
                    <>
                        {infoCirclesItems.map((it, i) => (
                            <InfoCircle
                                key={`${it} ${i}`}
                                recipe={it.letter === "p" ? ('recipe' in props ? { ...props.recipe, heading: heading, imageUrl: props.imageUrl } : undefined) : undefined}
                                letter={it.letter} content={it.content}
                                isLast={i === infoCirclesItems.length - 1}
                            />
                        ))}
                    </> : null}
                {outerChildren}
            </div>
        </div>
    )
}