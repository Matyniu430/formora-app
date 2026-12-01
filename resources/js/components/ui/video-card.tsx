import { getFileExtensionFromUrl } from "@/utils/misc";
import { Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface VideoCardProps {
    src: string,
    children?: React.ReactNode
}

export default function VideoCard({ src, children }: VideoCardProps) {
    const [videoToggle, setVideoToggle] = useState(false);
    const [fullscreenToggle, setFullscreenToggle] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        if (videoToggle) {
            video.play();
        } else {
            video.pause();
        }
        if (fullscreenToggle) {
            video.requestFullscreen();
        }
    }, [videoToggle, fullscreenToggle]);
    return (
        <div className="flex flex-col gap-2">
            <div
                className="card p-0 z-[200] overflow-hidden cursor-pointer max-w-[fit-content] max-h-[fit-content] relative flex items-center justify-center w-full"
                onClick={(e) => {
                    setVideoToggle(true)
                    e.stopPropagation()
                }}
            >
                <video ref={videoRef}
                    controls
                    onDoubleClick={() => { setFullscreenToggle(!fullscreenToggle) }}
                    className={`${!videoToggle && !fullscreenToggle ? "blur-xs object-cover grayscale opacity-50 pointer-events-none" : ""} w-full rounded-[6px] h-full max-h-[200px]`}
                >
                    <source src={src} type={`video/${getFileExtensionFromUrl(src)}`} />
                </video>
                {!videoToggle ? <Video size={64} color="#FF3131" className="absolute pointer-events-none" /> : null}
            </div>
            {children}
        </div>
    )
}