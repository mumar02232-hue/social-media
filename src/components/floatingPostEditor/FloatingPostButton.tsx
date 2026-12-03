"use client"

import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button"
import { useState } from "react";
import PostEditor from "./PostEditor";

export default function FloatingPostButton() {
    const [showDialog, setShowDialog] = useState(false);

    return (
        <>
            <Button onClick={() => setShowDialog(true)} className="rounded-xl justify-start gap-4" >
                <PlusCircle size={28} />
                <div className='flex items-center max-lg:hidden text-base font-medium'>Add Post</div>
            </Button>
            <PostEditor open={showDialog} onOpenChange={setShowDialog} />
        </>
    )
}