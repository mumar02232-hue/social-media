import prisma from "@/lib/prisma"
import { PrismaAdapter } from "@lucia-auth/adapter-prisma"
import { Lucia, Session, User } from "lucia";
import { cookies } from "next/headers";
import { cache } from "react";

const adapter = new PrismaAdapter(prisma.session, prisma.user);

export const lucia = new Lucia(adapter, {
    sessionCookie: {
        expires: false,
        attributes: {
            secure: process.env.NODE_ENV === "production"
        }
    },
    getUserAttributes(databaseUserAttributes) {
        return {
            id: databaseUserAttributes.id,
            username: databaseUserAttributes.username,
            displayName: databaseUserAttributes.displayName,
            avatarUrl: databaseUserAttributes.avatarUrl,
            wallpaperUrl: databaseUserAttributes.wallpaperUrl,
            googleId: databaseUserAttributes.googleId,
        };
    },
})

declare module "lucia" {
    interface Register {
        Lucia: typeof lucia;
        DatabaseUserAttributes: DatabaseUserAttributes;
    }
}

interface DatabaseUserAttributes {
    id: string,
    username: string,
    displayName: string,
    avatarUrl: string | null,
    wallpaperUrl: string | null,
    googleId: string | null,
}

export const validateRequest = cache(
    async (): Promise<
    { user: User; session: Session; error?: boolean | undefined } | { user: null; session: null; error?: boolean | undefined }
    > => {
        try {
            const sessionId = (await cookies()).get(lucia.sessionCookieName)?.value ?? null;

            if (!sessionId) {
                return {
                    user: null,
                    session: null,
                    error: false,
                };
            }

            const result = await lucia.validateSession(sessionId);


            if (result.session && result.session.fresh) {
                const sessionCookie = lucia.createSessionCookie(result.session.id);
                (await cookies()).set(
                    sessionCookie.name,
                    sessionCookie.value,
                    sessionCookie.attributes,
                );
            }
            if (!result.session) {
                const sessionCookie = lucia.createBlankSessionCookie();
                (await cookies()).set(
                    sessionCookie.name,
                    sessionCookie.value,
                    sessionCookie.attributes,
                );
            }

            return result

        } catch {
            return {
                user: null,
                session: null,
                error: true,
            }
        }
    },
);
