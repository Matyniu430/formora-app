import ImageCard from "./image-card";
import MediaContentCard from "./media-content-card";
import VideoCard from "./video-card";

interface ContentCardVideoProps {
    children: React.ReactNode,
    src: string
}

export default function ImageContentCard({children,src} : ContentCardVideoProps) {
    return (
        <MediaContentCard mediaChildren={<ImageCard src={src}/>}>
             {children}
        </MediaContentCard>
    )
}