import TrendsSidebar from "@/components/TrendsSidebar";

export default function RightSidebar() {
    return (
        <div className="custom-scrollbar rightsidebar">
            <div className="flex flex-1 flex-col justify-start">
                <TrendsSidebar />
            </div>
        </div>
    )
}