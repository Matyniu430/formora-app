import Modal from "@/layouts/app/modal";
import { RecipeT } from "@/types"
import { useContext, useState } from "react"
import { createPortal } from "react-dom";
import { RecipeModalToggleContext } from "@/contexts/selectedRecipeModalIndexContext";
import ImageCard from "./image-card";

interface InfoCircleProps {
    letter: string,
    content: string,
    recipe?: RecipeT & { imageUrl: string,heading:string },
    isLast?: boolean
}

export default function InfoCircle({ letter, content, recipe,isLast }: InfoCircleProps) {
    const [modalToggle, setModalToggle] = useState<boolean>(false);
    const recipeModalToggleContext = useContext(RecipeModalToggleContext);
    const modalInnerContainerStyle = "flex flex-col gap-4";
    let modalReactNode;
    if (recipe && modalToggle) {
        modalReactNode = <Modal
            heading={`przepis na ${recipe.heading}`}
            isFixed={recipeModalToggleContext ? false : true}
            setModalToggle={setModalToggle}
        >
            <>
                <div className={modalInnerContainerStyle}>
                    <p className="card-heading">Zdjęcie poglądowe</p>
                    <ImageCard src={recipe.imageUrl} />
                </div>
                <div className={modalInnerContainerStyle}>
                    <p className="card-heading">Wymagane składniki</p>
                    {recipe.ingredients.map((ingredient, i) => (
                        <>
                            <div key={`${ingredient} ${i}`} className="flex gap-12 justify-between">
                                <p className="first-letter:capitalize max-w-[60%]">{ingredient.name}</p>
                                <p className="text-right">{ingredient.requiredAmount}</p>
                            </div>
                            <hr />
                        </>
                    ))}
                </div>
                <div className={`${modalInnerContainerStyle}`}>
                    <p className="card-heading">Instrukcja</p>
                    <p>{recipe.instructions}</p>
                </div>
            </>
        </Modal>
    }
    return (
        <>
            <div className="flex items-center gap-4">
                <div className="bg-card-secondary flex items-center justify-center rounded-[6px] p-2 w-8 h-8">
                    <p className="text-white uppercase">{letter}</p>
                </div>
                <p className={`capitalize text-sm ${recipe ? "underline decoration-[#FF3131] cursor-pointer" : ''}`} onClick={() => { recipe ? setModalToggle(true) : null }}>{content}</p>
                {
                    recipeModalToggleContext && modalReactNode ? <>
                        {createPortal(modalReactNode, document.querySelector(".modals-stack")!)}
                    </> : modalReactNode
                }
            </div>
            {!isLast ? <hr /> : null}
        </>
    )
}