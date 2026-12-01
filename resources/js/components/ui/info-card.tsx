
interface InfoCardProps {
    heading: string,
    content: string,
    width?: string,
    capitalize?: boolean
}

export default function InfoCard({heading,content,width,capitalize} : InfoCardProps) {
    return (
        <div className={`flex ${width} justify-between gap-4 md:max-lg:flex md:max-lg:flex-col md:max-lg:gap-y-2 card`}>
            <p className="card-heading">{heading}</p>
            <p className={`${capitalize === false ? '' : 'capitalize'} max-md:text-right`}>{content}</p>
        </div>
    )
}