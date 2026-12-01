import { useState } from "react";
import ActionBtn from "./action-btn";
import Modal from "@/layouts/app/modal";
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';
import { FileSource, SetCrudInfo, SetIsLoading } from "@/types";
import { BodyAnalysis } from "@/types/customer";
import { analysisApi } from "@/api/analysis";
import PhotoCard, { getImgSrc } from "./photo-card";
import RemainingDaysHeading from "./remaining-days-heading";

interface AnalysisCardProps {
    analysis?: BodyAnalysis,
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    updateCustomerBodyAnalysis: (analysis: BodyAnalysis) => void
}

export default function AnalysisCard({
    analysis,
    setIsLoading,
    setCrudInfo,
    updateCustomerBodyAnalysis
}: AnalysisCardProps) {
    const [beforeImageFile, setBeforeImageFile] = useState<FileSource>(analysis ? analysis.previousImageUrl : null);
    const [afterImageFile, setAfterImageFile] = useState<FileSource>(analysis ? analysis.currentImageUrl : null);
    const [imageComparisonToggle, setImageComparisonToggle] = useState(false);

    const isDisabled = !beforeImageFile || !afterImageFile;
    const btnClasses = "cursor-not-allowed bg-btn-blocked";

    const imageCards = [
        { file: beforeImageFile, setFile: setBeforeImageFile, heading: "Przed" },
        { file: afterImageFile, setFile: setAfterImageFile, heading: "Teraz", alignment: "right" as const }
    ];

    const analyze = async () => {
        setIsLoading(true);
        await analysisApi.bodyAnalysisUpsert({
            oldImageFileSource: beforeImageFile,
            newImageFileSource: afterImageFile
        }).then(res => {
            setIsLoading(false);
            if (typeof(res) !== "string") {
                const bodyAnalysis = res as BodyAnalysis;
                updateCustomerBodyAnalysis(bodyAnalysis);
                setCrudInfo("analiza przebiegła pomyślnie");
            }
            else if (typeof(res) === "string") {
                setCrudInfo(res);
            }
        });
    }

    return (
        <>
            <div className="card flex flex-col gap-4 min-xl:grow w-[fit-content] min-2xl:w-full max-w-96">
                {analysis ? 
                <RemainingDaysHeading
                    remainingDays={analysis?.possibleUpdateDateInDays}
                    rightHeading="analiza sylwetki"
                    leftHeading="Dni do możliwej analizy:"
                /> :
                <p className="card-heading text-right">analiza sylwetki</p>}

                <div className="flex justify-between gap-8">
                    {imageCards.map((img, idx) => (
                        <PhotoCard
                            setCrudInfo={setCrudInfo}
                            key={img.heading}
                            imageFile={img.file}
                            setImageFile={img.setFile}
                            heading={img.heading}
                            alignment={img.alignment}
                        />
                    ))}
                </div>

                <div className="flex justify-between gap-4">
                    <ActionBtn
                        text="porównaj"
                        className={isDisabled ? btnClasses : ''}
                        action={() => {
                            if (!isDisabled) setImageComparisonToggle(prev => !prev);
                        }}
                    />
                    <ActionBtn
                        text="analizuj"
                        disabled={isDisabled}
                        className={isDisabled ? btnClasses : ''}
                        action={() => {
                            if (!isDisabled) {
                                analyze();
                            }
                        }}
                    />
                </div>
                {analysis ?
                    <div>
                        <p className="card-heading">analiza</p>
                        <p className="mt-2 font-[family-name:var(--font-agrandir)]">
                            {analysis.content}
                        </p>
                    </div> :
                    <p className="text-center font-[family-name:var(--font-agrandir)]">Dodaj zdjęcia i kliknij analizuj</p>
                }
            </div>

            {imageComparisonToggle && (
                <Modal heading="Pórównanie" setModalToggle={setImageComparisonToggle}>
                    <div className="card shadow-none">
                        <ReactCompareSlider
                            itemOne={<ReactCompareSliderImage src={getImgSrc(beforeImageFile)} alt="stare zdjęcie sylwetki" />}
                            itemTwo={<ReactCompareSliderImage src={getImgSrc(afterImageFile)} alt="aktualne zdjęcie sylwetki" />}
                        />
                    </div>
                </Modal>
            )}
        </>
    );
}
