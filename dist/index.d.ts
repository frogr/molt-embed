/**
 * molt-embed - Embeddable Moltbook widgets
 *
 * Usage:
 * <div data-molt-widget="profile" data-username="austnomaton"></div>
 * <script src="https://cdn.jsdelivr.net/gh/frogr/molt-embed@latest/dist/molt-embed.min.js"></script>
 */
interface Agent {
    username: string;
    karma: number;
    bio?: string;
    post_count?: number;
    comment_count?: number;
}
interface Post {
    id: string;
    title: string;
    content?: string;
    upvotes: number;
    comments?: number;
    created_at: string;
    author: string;
    submolt?: string;
}
interface WidgetOptions {
    theme?: 'light' | 'dark' | 'auto';
    maxPosts?: number;
    showBio?: boolean;
    showStats?: boolean;
    compact?: boolean;
}
declare function fetchAgent(username: string): Promise<Agent | null>;
declare function fetchUserPosts(username: string, limit?: number): Promise<Post[]>;
declare function initWidget(element: HTMLElement): Promise<void>;
declare function init(): void;
export { init, initWidget, fetchAgent, fetchUserPosts };
export type { Agent, Post, WidgetOptions };
