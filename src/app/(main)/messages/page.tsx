import { Metadata } from "next";
import Chat from "./Chat";

export const metadata: Metadata = {
  title: "Messages"
}

export default function Page() {
  return (
    <div className="chat-container w-full">
      <main className="flex flex-col w-full min-w-0 gap-5 h-full">
        <div className="w-full min-w-0 space-y-5 h-full">
          <Chat />
        </div>
      </main>
    </div>
  );
}