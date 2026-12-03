import Image from "next/image";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import UserButton from "../UserButton";
import SearchField from "../SearchField";

interface TopbarProps {
    activeTab?: string;
    setActiveTab?: (tab: string) => void;
    title: string;
}

export default function Topbar({ activeTab, setActiveTab, title }: TopbarProps) {
    return (
        <div className="topbar">
            <div className="flex flex-col w-full space-y-2">
                <div className="flex flex-row w-full items-center justify-between">
                    <Link href="/" className="flex items-center gap-4">
                        <Image src="/logo.svg" alt="Logo" width={28} height={28} />
                        <p className="text-heading3-bold max-xs:hidden">
                            App
                        </p>
                    </Link>
                    <div className="flex items-center gap-3">
                        <UserButton />
                    </div>
                </div>
                <div className="w-full space-y-3">
                    {!title ?
                        (
                            <Tabs value={activeTab} onValueChange={setActiveTab}>
                                <TabsList>
                                    <TabsTrigger value="for-you" onClick={() => setActiveTab?.('for-you')} className={
                                        activeTab === 'for-you' ? 'active-tab-class' : ''
                                    }>
                                        For you
                                        {activeTab === 'for-you' && <div className="h-1 w-20 rounded-full bg-primary absolute bottom-0"></div>}
                                    </TabsTrigger>
                                    <TabsTrigger value="following" onClick={() => setActiveTab?.('following')} className={
                                        activeTab === 'following' ? 'active-tab-class' : ''
                                    }>
                                        Following
                                        {activeTab === 'following' && <div className="h-1 w-20 rounded-full bg-primary absolute bottom-0"></div>}
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>
                        ) : title !== "Messages" && (
                            <>
                                <div className="text-center font-bold">
                                    {title}
                                </div>
                                {
                                    title === "Search" && (
                                        <div className="w-full">
                                            <SearchField />
                                        </div>
                                    )}
                            </>
                        )}
                </div>
            </div>
        </div>
    )
}