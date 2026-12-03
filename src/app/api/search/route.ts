import { validateRequest } from "@/app/auth";
import prisma from "@/lib/prisma";
import { getPostDataInclude, getUserDataSelect, PostsAndUsersPage } from "@/lib/types";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q") || "";
    const cursor = req.nextUrl.searchParams.get("cursor") || undefined;

    const searchQuery = q.split(" ").join(" & ");

    const pageSize = 10;

    const { user } = await validateRequest();

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [users, posts] = await prisma.$transaction([
      prisma.user.findMany({
        where: {
          AND: [
            {
              OR: [
                {
                  displayName: {
                    contains: searchQuery,
                    mode: 'insensitive',
                  }
                },
                {
                  username: {
                    contains: searchQuery,
                    mode: 'insensitive',
                  }
                }
              ]
            }
          ]
        },
        select: getUserDataSelect(user.id),
        take: pageSize + 1,
        cursor: cursor ? { id: cursor } : undefined
      }),
    
      prisma.post.findMany({
        where: {
          OR: [
            {
              content: {
                search: searchQuery,
              },
            },
            {
              user: {
                displayName: {
                  search: searchQuery,
                  mode: 'insensitive',
                },
              },
            },
            {
              user: {
                username: {
                  search: searchQuery,
                  mode: 'insensitive',
                },
              },
            },
          ],
        },
        include: getPostDataInclude(user.id),
        orderBy: { createdAt: "desc" },
        take: pageSize + 1,
        cursor: cursor ? { id: cursor } : undefined,
      }),
    ]);    

    const nextPostCursor = posts.length > pageSize ? posts[pageSize].id : null;
    const nextUserCursor = users.length > pageSize ? users[pageSize].id : null;

    const data: PostsAndUsersPage = {
      posts: posts.slice(0, pageSize),
      users: users.slice(0, pageSize),
      nextCursor: {
        nextPostCursor,
        nextUserCursor,
      }
    };

    return Response.json(data);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
