"use client"

import React, { createContext, useContext } from "react"

interface UserContext {
    username: string;
    unreadNotificationsCount: number;
    unreadMessagesCount: number;
}

const UserContext = createContext<UserContext | null>(null)

export default function SessionProvider({ children, value }: React.PropsWithChildren<{ value: UserContext }>) {
    return (
        <UserContext.Provider value={(value)}>
            {children}
        </UserContext.Provider>
    )
}

export function UserValues() {
    const context = useContext(UserContext)
    if (!context) {
        throw new Error("useSession must be used within a SessionProvider");
    }
    return context;
}