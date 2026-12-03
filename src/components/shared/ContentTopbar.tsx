import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import SearchField from "../SearchField";

interface ContentTopbarProps {
    activeTab?: string;
    setActiveTab?: (tab: string) => void;
    title?: string | "";
}

export default function ContentTopbar({ activeTab, setActiveTab, title }: ContentTopbarProps) {
    return (<>
        {
            title !== "Messages" && (
                <div className="content-topbar">
                    <div className="w-full flex items-center justify-center">
                        <div className="w-full max-w-2xl space-y-5">
                            {!title ?
                                (
                                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                                        <TabsList>
                                            <TabsTrigger value="for-you" onClick={() => setActiveTab?.('for-you')} className={
                                                activeTab === 'for-you' ? 'active-tab-class' : ''
                                            }>
                                                For you
                                                {activeTab === 'for-you'  && <div className="h-1 w-20 rounded-full bg-primary absolute bottom-0"></div>}
                                            </TabsTrigger>
                                            <TabsTrigger value="following" onClick={() => setActiveTab?.('following')} className={
                                                activeTab === 'following' ? 'active-tab-class' : ''
                                            }>
                                                Following
                                                {activeTab === 'following' && <div className="h-1 w-20 rounded-full bg-primary absolute bottom-0"></div>}
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                ) : (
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
            )}
    </>
    )
}