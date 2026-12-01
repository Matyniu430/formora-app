
export default function ChatTypingAnimation() {
    return (
        <div className="rounded-full border border-white mx-auto flex justify-center items-center  gap-1 w-12 h-6 bg-[#FF3131]">
            <span className="block w-2 animate-bounce duration-1000 h-2 bg-white rounded-full"></span>
            <span className="block w-2 animate-bounce duration-1000 delay-100 h-2 bg-white rounded-full"></span>
            <span className="block w-2 animate-bounce duration-1000 delay-300 h-2 bg-white rounded-full"></span>
        </div>
    )
}