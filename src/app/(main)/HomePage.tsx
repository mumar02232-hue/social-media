"use client"

import PostEditor from "@/components/posts/editor/PostEditor";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import ForYouFeed from "./ForYouFeed";
import FollowingFeed from "./FollowingFeed";
import { useActiveTab } from "./ActiveTabContext";

export default function HomePage() {
    const { activeTab, setActiveTab } = useActiveTab();

    return (
        <div className="content-container w-full max-w-3xl">
            <main className="flex flex-col w-full min-w-0 gap-5">
                <div className="w-full min-w-0 space-y-5">
                    <PostEditor />
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsContent value="for-you">
                            <ForYouFeed />
                        </TabsContent>
                        <TabsContent value="following">
                            <FollowingFeed />
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
        </div>
    );
}