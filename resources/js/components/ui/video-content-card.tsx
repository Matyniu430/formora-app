import MediaContentCard from "./media-content-card";
import VideoCard from "./video-card";

interface ContentCardVideoProps {
    children: React.ReactNode,
    videoCardChildren?: React.ReactNode,
    src: string
}

export default function ContentCardVideo({ children,videoCardChildren, src }: ContentCardVideoProps) {
    return (
        <MediaContentCard
            mediaChildren={
                <VideoCard
                    src={src}
                    children={videoCardChildren}
                />
            }
        >
            {children}
        </MediaContentCard>
    )
}