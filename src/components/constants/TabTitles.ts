const TabTitles: Record<string, string> = {
    bookmarks: "Bookmarks",
    messages: "Messages",
    notifications: "Notifications",
    search: "Search",
    hashtag: "Hashtags",
    marketplace: "Marketplace",
    posts: "Posts",
};

export const getTabTitle = (key: string) => TabTitles[key] || "";