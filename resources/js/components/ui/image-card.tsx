
interface ImageCardProps {
    src: string;
}

export default function ImageCard({ src }: ImageCardProps) {
    return (
        <div className="card p-0 z-[200] overflow-hidden cursor-pointer max-w-[fit-content] relative flex items-center justify-center w-full">
            <img className="w-full object-cover rounded-[6px] h-full max-h-[200px]" src={src} />
        </div>
    );
}