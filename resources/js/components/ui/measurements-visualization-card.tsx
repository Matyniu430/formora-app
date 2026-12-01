import bodyAnatomyImg from '../../../images/anatomy.svg';
import ActionBtn from './action-btn';
import React, { useState } from 'react';
import Modal from '@/layouts/app/modal';
import { Measurements } from '@/types/customer';
import { MeasurementsAnalysis } from '@/types';

interface MusclePartMeasurementCellProps {
    musclePartName: string
    measurement: string,
    alignmentProps: CellAlignmentStyleProps
}

interface CellAlignmentStyleProps {
    top?: number,
    left?: number,
    right?: number,
    bottom?: number
}

interface musclePartsAnalysisBtnProps {
    text: string,
    modalHeading: string,
    analysisContent: string,
}

interface MeasurementsVisualizationCardProps {
    measurements: Measurements,
    analysis?: MeasurementsAnalysis
}

export default function MeasurementsVisualizationCard({
    measurements,
    analysis
}: MeasurementsVisualizationCardProps) {
    const [activeModalIndex, setActiveModalIndex] = useState<number | null>(null);
    const measurementCells: MusclePartMeasurementCellProps[] = [
        {
            musclePartName: 'biceps',
            measurement: measurements.armCm,
            alignmentProps: { top: 70, left: 20 },
        },
        {
            musclePartName: 'klatka piersiowa',
            measurement: measurements.chestCm,
            alignmentProps: { top: 130, right: 10 },
        },
        {
            musclePartName: 'talia',
            measurement: measurements.waistCm,
            alignmentProps: { top: 160, left: 40 },
        },
        {
            musclePartName: 'biodra',
            measurement: measurements.hipsCm,
            alignmentProps: { bottom: 300, right: 5 },
        },
        {
            musclePartName: 'uda',
            measurement: measurements.thighCm,
            alignmentProps: { bottom: 220, right: 15 },
        },
    ];
    if (analysis) {
        var musclePartsAnalysisBtns: musclePartsAnalysisBtnProps[] = [{
            text: "Biceps",
            modalHeading: "analiza obwodu bicepsa",
            analysisContent: analysis.armAnalysis
        },
        {
            text: "Klatka piersiowa",
            modalHeading: "analiza obwodu klatki piersiowej",
            analysisContent: analysis.chestAnalysis
        },
        {
            text: "Uda",
            modalHeading: "analiza obwodu ud",
            analysisContent: analysis.thighsAnalysis
        },
        ];
    }

    return (
        <div className="card flex flex-col justify-between grow">
            <p className="card-heading text-right">wizualizacja pomiarów</p>
            <div className='relative self-center mt-4 self-center'>
                <img src={bodyAnatomyImg} className='h-[600px] self-center' alt="anatomia człowieka" />
                {measurementCells.map((cell, index) => (
                    <MusclePartMeasurementCell
                        key={index}
                        musclePartName={cell.musclePartName}
                        measurement={cell.measurement}
                        alignmentProps={cell.alignmentProps}
                    />
                ))}
            </div>
            <div className='flex flex-col gap-4'>
                <p className='card-heading'>Analiza partii mięśniowych</p>
                <p className='font-[family-name:var(--font-agrandir)] text-sm max-w-[90%] text-justify'>W tym miejscu możesz zobaczyć, czy twój progres w obwodach danej partii mięśniowej był odpowiedni, lub za mały (opcja dostępna jedynie przy celu budowania masy mięśniowej)</p>
                <div className='flex max-sm:flex-wrap gap-4 max-sm:justify-start justify-between'>
                    {analysis ? musclePartsAnalysisBtns!.map((b, i) => (
                        <React.Fragment key={`${b} ${i}`}>
                            <ActionBtn className='h-8 flex justify-center items-center' action={() => { setActiveModalIndex(i) }} text={b.text} />
                            {activeModalIndex === i ?
                                <Modal setModalToggle={() => setActiveModalIndex(null)} heading={b.modalHeading}>
                                    <p className='font-[family-name:var(--font-agrandir)]'>{b.analysisContent}</p>
                                </Modal> : null}
                        </React.Fragment>
                    )) : <div className='flex flex-col gap-4'>
                    <p className='card-heading'>brak analizy</p> 
                    <hr/>
                    <p className='card-heading'>dodaj lub zaktualizuj swoje pomiary do szczegółowej analizy</p>
                    </div>}
                </div>
            </div>
        </div>
    )
}

export function MusclePartMeasurementCell({ musclePartName, measurement, alignmentProps }: MusclePartMeasurementCellProps) {
    const cellAlignmentStyle: CellAlignmentStyleProps = {}
    if (alignmentProps.top) cellAlignmentStyle.top = alignmentProps.top;
    if (alignmentProps.bottom) cellAlignmentStyle.bottom = alignmentProps.bottom;
    if (alignmentProps.left) cellAlignmentStyle.left = alignmentProps.left;
    if (alignmentProps.right) cellAlignmentStyle.right = alignmentProps.right;

    return (
        <div className='absolute' style={cellAlignmentStyle}>
            <p className='card-heading text-stroke-1 text-sm text-center'>{musclePartName}</p>
            <div className='card bg-white p-1 flex flex-col items-center mt-2 justify-center px-6'>
                <p className='text-xs'>{measurement} cm</p>
            </div>
        </div>
    )
}