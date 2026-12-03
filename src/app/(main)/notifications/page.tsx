import { Metadata } from "next";
import Notifications from "./Notifications";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function Page() {
  return (
    <div className="content-container w-full max-w-3xl">
      <main className="flex flex-col w-full min-w-0 gap-5">
        <div className="w-full min-w-0 space-y-5">
          <Notifications />
        </div>
      </main>
    </div>
  );
}
