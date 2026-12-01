import { CircleArrowRight, File } from "lucide-react";
import ProfileCircle from "./profile-circle";
import { useWindowSize } from "@uidotdev/usehooks";
import ChatBubble from "./chat-bubble";
import { useEffect, useRef, useState } from "react";
import React from "react";
import { debounce, getCookie } from "@/utils/misc";
import { ChatMessage, SetCrudInfo } from "@/types";
import { AdminUpdatedChatMessages } from "@/types/admin/chat";
import ChatTypingAnimation from "./chat-typing-animation";
import { post } from "@/lib/fetch";
import SpinningLoader from "./loader";
import Echo, { Broadcaster } from "laravel-echo";
import { echoInstance } from "@/data/ws";
import ChatMessagesSuspenseContainer from "./chat-messages-suspense-container";
import { handleFileChange } from "@/utils/images";

interface Advisor {
    profilePicUrl: string,
    id: number,
    name: string,
    position: string
}

interface BaseChatCardProps {
    initialMessages?: ChatMessage[];
    senderId: number;
    setCrudInfo: SetCrudInfo,
    isAdmin?: false;
}

interface AdminChatCardProps {
    senderId: number;
    setCrudInfo: SetCrudInfo,
    isAdmin: true;
    receiverId: number;
}

type ChatCardProps = BaseChatCardProps | AdminChatCardProps;

type ChatTypingState = 'typing-started' | 'typing-stopped';

interface NewChatMessageEchoT {
    messages: ChatMessage[]
}

interface ChatTypingEchoT {
    state: ChatTypingState
}

type GetChatMessagesRes = {
    messages: ChatMessage[]
}

type NewChatMessageCallback = (e: NewChatMessageEchoT) => void;
type ChatTypingCallback = (e: ChatTypingEchoT) => void;
type StateEcho = Echo<keyof Broadcaster>;

type EchoFnBaseProps = {
    channel: string,
    event: string,
    callback: NewChatMessageCallback | ChatTypingCallback
}

export default function ChatCard({
    ...props
}: ChatCardProps) {
    const { senderId, isAdmin, setCrudInfo } = props;
    const size = useWindowSize();
    const width = size.width ?? 0;
    const isMobile = width < 640 ? true : false;
    const [msgInputValue, setMsgInputValue] = useState<string | null>(null);
    const [currentAdvisorIndex, setCurrentAdvisorIndex] = useState<number>(0);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isFetchingMessages, setIsFetchingMessages] = useState<boolean>(false);
    const [availableAdvisors, setAvailableAdvisors] = useState<Advisor[]>([]);
    const [isCounterpartyTyping, setIsCounterpartyTyping] = useState<boolean>(false);
    const [receiverId, setReceiverId] = useState<number | null>(props.isAdmin === true ? props.receiverId : 2);
    const [newChatMessageEcho, setNewChatMessageEcho] = useState<StateEcho>();
    const [chatTypingEcho, setChatTypingEcho] = useState<StateEcho>();
    const [chatFile, setChatFile] = useState<File | null>(null);
    const chatTypingEvent = '.ChatTyping';
    const newChatMessageEvent = '.NewChatMessage';
    const newChatMessageChannel = `chat.${senderId}-${receiverId}`;
    const chatTypingChannel = `chat-typing.${senderId}-${receiverId}`;

    const getChatMessages = async () => {
        const formData = new FormData();
        formData.append('senderId', `${senderId}`);
        formData.append('receiverId', `${receiverId}`);
        setIsFetchingMessages(true);
        const data = await post<GetChatMessagesRes>({
            url: 'http://127.0.0.1:8000/chat/messages/get',
            body: formData,
            method: "POST"
        })
        setIsFetchingMessages(false);
        if (typeof (data) !== "string") {
            setChatMessages(data.messages);
        }
        else {
            setCrudInfo(data);
        }
    }

    const sendTypingStoppedSignal = debounce(() => sendTypingSignal('typing-stopped'), 5000);

    const sendTypingStartedSignal = () => sendTypingSignal('typing-started');

    useEffect(() => {
        if (availableAdvisors.length > 0) {
            setReceiverId(availableAdvisors[currentAdvisorIndex].id);
        }
    }, [currentAdvisorIndex]);

    const newChatMessageCallback: NewChatMessageCallback = (e: NewChatMessageEchoT) => {
        setChatMessages(e.messages);
    }
    const chatTypingCallback: ChatTypingCallback = (e: ChatTypingEchoT) => {
        if (e.state === "typing-started") setIsCounterpartyTyping(true);
        else if (e.state === "typing-stopped") setIsCounterpartyTyping(false);
    }
    const createEchoInstance = ({ channel, event, callback }: EchoFnBaseProps) => {
        const echo = new Echo(echoInstance);
        echo.private(channel).listen(event, callback);
        return echo;
    }
    const changeEchoChannel = ({
        echo,
        channel,
        event,
        callback
    }: EchoFnBaseProps & { echo: StateEcho }) => {
        echo.leaveAllChannels();
        echo.private(channel).listen(event, callback);
    }
    useEffect(() => {
        const newChatMessageEchoFnProps: EchoFnBaseProps = {
            channel: newChatMessageChannel,
            event: newChatMessageEvent,
            callback: newChatMessageCallback
        }
        const chatTypingEchoFnProps: EchoFnBaseProps = {
            channel: chatTypingChannel,
            event: chatTypingEvent,
            callback: chatTypingCallback,
        }
        setIsCounterpartyTyping(false);
        if (!newChatMessageEcho) {
            setNewChatMessageEcho(createEchoInstance(newChatMessageEchoFnProps));
        }
        if (!chatTypingEcho) {
            setChatTypingEcho(createEchoInstance(chatTypingEchoFnProps));
        }
        if (newChatMessageEcho) {
            changeEchoChannel({
                ...newChatMessageEchoFnProps,
                echo: newChatMessageEcho
            });
        }
        if (chatTypingEcho) {
            changeEchoChannel({
                ...chatTypingEchoFnProps,
                echo: chatTypingEcho
            });
        }
        getChatMessages();

    }, [receiverId]);

    useEffect(() => {
        if (isAdmin === true) {
            setReceiverId(props.receiverId);
        }
        else {
            async function getAvailableAdvisors() {
                await fetch('http://127.0.0.1:8000/chat/advisors')
                    .then(res => res.json())
                    .then(data => {
                        const advisors = data.advisors;
                        setReceiverId(advisors[0].id);
                        setAvailableAdvisors(advisors);
                    })
                    .catch(err => {
                        setCrudInfo(err);
                    })
            }
            getAvailableAdvisors();
        }
        getChatMessages();
    }, []);

    const sendTypingSignal = async (state: ChatTypingState) => {
        const formData = new FormData();
        formData.append('senderId', `${senderId}`);
        formData.append('receiverId', `${receiverId}`);
        formData.append('state', state);
        const XSRF_TOKEN = getCookie("XSRF-TOKEN");
        await fetch('http://127.0.0.1:8000/chat/messages/typing', {
            method: "POST",
            body: formData,
            headers: {
                "X-XSRF-Token": XSRF_TOKEN,
            }
        })
    };

    useEffect(() => {
        if (msgInputValue) {
            sendTypingStartedSignal();
            sendTypingStoppedSignal();
        }
    }, [msgInputValue]);

    const sendMsg = async (type?: "file" | "text") => {
        const XSRF_TOKEN = getCookie("XSRF-TOKEN");
        const formData = new FormData();
        formData.append('senderId', `${senderId}`);
        formData.append('receiverId', `${receiverId}`);
        if (!type || type === "text") {
            setMsgInputValue(null);
            formData.append('message', msgInputValue!);
        }
        chatFile ? formData.append('chat-file', chatFile) : null;
        sendTypingStoppedSignal.cancel();
        setChatFile(null);
        sendTypingSignal('typing-stopped');
        setIsLoading(true);
        await fetch('http://127.0.0.1:8000/chat/messages/new', {
            method: "POST",
            headers: {
                "X-XSRF-Token": XSRF_TOKEN,
            },
            body: formData
        });
        setIsLoading(false);
    }

    useEffect(() => {
        if (chatFile !== null) {
            sendMsg("file");
        }
    }, [chatFile]);

    const isChatEmpty = chatMessages.length === 0;
    const chatLayoutProps = {
        isMobile,
        isAdmin,
        availableAdvisors,
        isLoading,
        setCurrentAdvisorIndex,
        setChatFile,
        inputValue: msgInputValue,
        setInputValue: setMsgInputValue,
        setCrudInfo,
        sendMsg,
    };
    const containerRef = useRef<HTMLDivElement>(null);
    const noAdvisorsAvailable = !isAdmin && availableAdvisors.length === 0;
    return (
        <div className={`max-2xl:w-full card flex flex-col gap-4 ${isFetchingMessages ? "pointer-events-none" : ''}`}>
            <p className="card-heading text-right">Czat</p>
            <div className={`flex justify-between gap-4 ${isAdmin ? 'flex-col' : ""}`}>
                <div className="flex flex-col gap-4 w-full">
                    {!isAdmin && !noAdvisorsAvailable ?
                        <div className="card">
                            <SelectedAdvisor
                                currentAdvisorIndex={currentAdvisorIndex}
                                availableAdvisors={availableAdvisors}
                            />
                        </div> : null}
                    <div className={`card p-0 flex relative h-full ${isChatEmpty ? 'items-center justify-center' : ''} flex-col min-h-72`}>
                        {isFetchingMessages ?
                            <ChatMessagesSuspenseContainer>
                                <SpinningLoader />
                            </ChatMessagesSuspenseContainer>
                            : null
                        }
                        {
                            !isAdmin && availableAdvisors.length === 0 ?
                                <ChatMessagesSuspenseContainer>
                                    <p className="card-heading text-center font-[family-name:var(--font-agrandir)] text-sm">Brak dostępnych trenerów</p>
                                </ChatMessagesSuspenseContainer> : null

                        }
                        {isChatEmpty && !isFetchingMessages && ((!isAdmin && availableAdvisors.length > 0) || isAdmin) ?
                            <div className="flex flex-col gap-4">
                                <ChatTypingAnimation />
                                <p className="card-heading text-sm font-[family-name:var(--font-agrandir)] text-center">Napisz pierwszą wiadomość</p>
                            </div> : null
                        }
                        {!isFetchingMessages ? <ChatMessages
                            chatMessages={chatMessages}
                            ref={containerRef}
                            isCounterpartyTyping={isCounterpartyTyping}
                        /> : null}
                        <div className={`self-center absolute bottom-4 animate-pulse ${!isCounterpartyTyping ? 'hidden' : ''}`}>
                            <ChatTypingAnimation />
                        </div>
                    </div>
                    <MobileChatCardPartialLayout
                        {...chatLayoutProps}
                    />
                </div>
                <DesktopChatCardPartialLayout
                    {...chatLayoutProps}
                />
            </div>
        </div>
    )
}

interface SelectedAdvisor {
    availableAdvisors: Advisor[],
    currentAdvisorIndex: number
}

interface LayoutProps {
    isMobile: boolean,
    isAdmin: boolean | undefined,
    isLoading: boolean,
    setCurrentAdvisorIndex: React.Dispatch<React.SetStateAction<number>>,
    sendMsg: () => void,
    setInputValue: React.Dispatch<React.SetStateAction<string | null>>,
    inputValue: string | null,
    setChatFile: React.Dispatch<React.SetStateAction<File | null>>,
    setCrudInfo: SetCrudInfo,
    availableAdvisors: Advisor[]
}

function MobileChatCardPartialLayout({
    isMobile,
    isLoading,
    availableAdvisors,
    isAdmin,
    setCurrentAdvisorIndex,
    sendMsg,
    setChatFile,
    setCrudInfo,
    inputValue,
    setInputValue
}: LayoutProps) {
    const isAvailable = availableAdvisors.length > 0 || isAdmin;
    const debouncedSetInputValue = debounce((e) => setInputValue(e.target.value), 700);
    const inputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.value = inputValue || '';
        }
    }, [inputValue]);

    return (
        <>
            {isMobile && !isAdmin && availableAdvisors.length > 0 && (
                <AdvisorSelectTab
                    availableAdvisors={availableAdvisors}
                    setCurrentAdvisorIndex={setCurrentAdvisorIndex}
                    className="card flex gap-8 items-center grow justify-center"
                />
            )}
            <div className="card flex items-center justify-between h-16 gap-4">
                <input
                    onKeyUp={(event) => event.key === 'Enter' && inputValue && sendMsg()}
                    disabled={!isAvailable}
                    className={`${isAvailable ? '' : 'cursor-not-allowed'} max-w-[fit-content]`}
                    ref={inputRef}
                    onChange={debouncedSetInputValue}
                    placeholder="napisz wiadomość"
                />
                <div className="card p-1 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <File color="#FF3131" width={24} />
                    <input
                        onChange={(e) => handleFileChange(e, setChatFile, setCrudInfo)}
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept="image/*,video/*,audio/*"
                    />
                </div>
            </div>
            {isMobile && (
                <SendMsgBtn isLoading={isLoading} inputValue={inputValue} sendMsg={sendMsg} />
            )}
        </>
    );
}

function DesktopChatCardPartialLayout({
    isMobile,
    isLoading,
    isAdmin,
    setCurrentAdvisorIndex,
    sendMsg,
    inputValue,
    availableAdvisors
}: Omit<LayoutProps, "setInputValue"> & {
    setInputValue?: React.Dispatch<React.SetStateAction<string | null>>;
}) {
    if (isMobile) return null;

    const isAvailable = !isAdmin && availableAdvisors.length > 0;
    const sendMsgBtn = <SendMsgBtn isLoading={isLoading} sendMsg={sendMsg} inputValue={inputValue} />;

    return (
        <div className="flex flex-col gap-4 justify-between">
            {isAvailable ? (
                <>
                    <AdvisorSelectTab
                        availableAdvisors={availableAdvisors}
                        setCurrentAdvisorIndex={setCurrentAdvisorIndex}
                        className="card flex flex-col gap-8 items-center grow justify-center"
                    />
                    {sendMsgBtn}
                </>
            ) : (
                isAdmin && sendMsgBtn
            )}
        </div>
    );
}

function SelectedAdvisor({ availableAdvisors, currentAdvisorIndex }: SelectedAdvisor) {
    return (
        <div className="flex items-center justify-between gap-4">
            {availableAdvisors.map((a, i) => {
                if (i === currentAdvisorIndex) {
                    return (
                        <React.Fragment key={`${a} ${i}`}>
                            <ProfileCircle src={a.profilePicUrl} alt={`zdjęcie profilowe - ${a.name}`} />
                            <div className="text-center">
                                <p className="text-xs capitalize">{a.name}</p>
                                <p className="text-xs card-heading mt-1 font-[family-name:var(--font-agrandir)]">{a.position}</p>
                            </div>
                        </React.Fragment>
                    )
                }
            })}
        </div>
    )
}

interface ChatMessagesProps {
    chatMessages: ChatMessage[],
    isCounterpartyTyping: boolean,
    ref: React.RefObject<HTMLDivElement | null>
}


function ChatMessages({ chatMessages, isCounterpartyTyping, ref }: ChatMessagesProps) {
    useEffect(() => {
        if (ref.current) {
            ref.current.scrollTo({
                top: ref.current.scrollHeight - ref.current.clientHeight,
                behavior: "smooth",
            });
        }
    }, [chatMessages]);
    return (
        <div ref={ref} className={`mt-4 px-4 relative chat flex flex-col max-h-64 overflow-y-scroll gap-2 ${isCounterpartyTyping ? 'pb-8' : 'pb-4'}`}>
            {chatMessages.map((m, i) => {
                const prevMsg = chatMessages[i - 1];
                return (
                    <ChatBubble
                        isFile={m.isFile}
                        key={`${m} ${i}`}
                        dir={m.name.toLowerCase() === "ty" ? "right" : "left"}
                        name={prevMsg ? (prevMsg.name !== m.name ? m.name : undefined) : m.name}
                        content={m.content}
                    />
                )
            })}
        </div>
    )
}

interface AdvisorSelectTabProps {
    className?: string,
    availableAdvisors: Advisor[]
    setCurrentAdvisorIndex: React.Dispatch<React.SetStateAction<number>>
}

function AdvisorSelectTab({ className, availableAdvisors, setCurrentAdvisorIndex }: AdvisorSelectTabProps) {
    return (
        <div className={className} >
            {availableAdvisors.map((a, i) => (
                <ProfileCircle setCurrentAdvisorIndex={setCurrentAdvisorIndex} index={i} src={a.profilePicUrl} alt={`zdjęcie profilowe - ${a.name}`} key={`${a} ${i}`} />
            ))}
        </div>
    )
}

interface SendMsgBtnProps {
    sendMsg: () => void;
    inputValue: string | null,
    isLoading: boolean
}

function SendMsgBtn({ sendMsg, inputValue, isLoading }: SendMsgBtnProps) {
    const canSendMsg = inputValue && inputValue.length > 0;
    return (
        <div className={`card h-16 flex items-center justify-center ${canSendMsg ? "cursor-pointer" : 'cursor-not-allowed'}`} onClick={() => canSendMsg ? sendMsg() : null}>
            {isLoading ? <SpinningLoader /> : <CircleArrowRight className="duration-300" color={`${canSendMsg ? "#FF3131" : "#1E1E1E"}`} size={24} />}
        </div>
    )
}