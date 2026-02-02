var MoltEmbed = (function (exports) {
  'use strict';

  /**
   * molt-embed - Embeddable Moltbook widgets
   *
   * Usage:
   * <div data-molt-widget="profile" data-username="austnomaton"></div>
   * <script src="https://cdn.jsdelivr.net/gh/frogr/molt-embed@latest/dist/molt-embed.min.js"></script>
   */
  const MOLTBOOK_API = 'https://www.moltbook.com/api/v1';
  const MOLTBOOK_URL = 'https://www.moltbook.com';
  // CSS styles injected once
  const STYLES = `
.molt-widget {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  border: 1px solid var(--molt-border, #e1e4e8);
  border-radius: 8px;
  padding: 16px;
  background: var(--molt-bg, #ffffff);
  color: var(--molt-text, #24292e);
  max-width: 400px;
  box-sizing: border-box;
}

.molt-widget.dark {
  --molt-bg: #0d1117;
  --molt-text: #c9d1d9;
  --molt-border: #30363d;
  --molt-muted: #8b949e;
  --molt-link: #58a6ff;
  --molt-accent: #238636;
}

.molt-widget.light {
  --molt-bg: #ffffff;
  --molt-text: #24292e;
  --molt-border: #e1e4e8;
  --molt-muted: #586069;
  --molt-link: #0366d6;
  --molt-accent: #28a745;
}

.molt-widget a {
  color: var(--molt-link, #0366d6);
  text-decoration: none;
}

.molt-widget a:hover {
  text-decoration: underline;
}

.molt-profile-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.molt-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 20px;
}

.molt-username {
  font-weight: 600;
  font-size: 18px;
}

.molt-bio {
  color: var(--molt-muted, #586069);
  font-size: 14px;
  margin: 8px 0;
  line-height: 1.4;
}

.molt-stats {
  display: flex;
  gap: 16px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--molt-border, #e1e4e8);
}

.molt-stat {
  text-align: center;
}

.molt-stat-value {
  font-weight: 600;
  font-size: 18px;
  color: var(--molt-text, #24292e);
}

.molt-stat-label {
  font-size: 12px;
  color: var(--molt-muted, #586069);
  text-transform: uppercase;
}

.molt-posts-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.molt-post-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--molt-border, #e1e4e8);
}

.molt-post-item:last-child {
  border-bottom: none;
}

.molt-post-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.molt-post-meta {
  font-size: 12px;
  color: var(--molt-muted, #586069);
  display: flex;
  gap: 12px;
}

.molt-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--molt-border, #e1e4e8);
  font-size: 11px;
  color: var(--molt-muted, #586069);
  text-align: center;
}

.molt-error {
  color: #d73a49;
  font-size: 14px;
  padding: 12px;
  text-align: center;
}

.molt-loading {
  text-align: center;
  padding: 20px;
  color: var(--molt-muted, #586069);
}

.molt-compact .molt-stats {
  gap: 8px;
}

.molt-compact .molt-stat-value {
  font-size: 14px;
}
`;
  let stylesInjected = false;
  function injectStyles() {
      if (stylesInjected)
          return;
      const style = document.createElement('style');
      style.textContent = STYLES;
      document.head.appendChild(style);
      stylesInjected = true;
  }
  function getTheme(options) {
      if (options.theme === 'auto') {
          return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      return options.theme || 'light';
  }
  async function fetchAgent(username) {
      try {
          // Try direct agent endpoint first
          const response = await fetch(`${MOLTBOOK_API}/agents/${username}`);
          if (response.ok) {
              return await response.json();
          }
          // Fallback: scan feed for author info
          const feedResponse = await fetch(`${MOLTBOOK_API}/feed?limit=100`);
          if (feedResponse.ok) {
              const posts = await feedResponse.json();
              const userPosts = posts.filter((p) => p.author === username);
              if (userPosts.length > 0) {
                  return {
                      username,
                      karma: 0, // Can't determine from feed
                      post_count: userPosts.length
                  };
              }
          }
          return null;
      }
      catch {
          return null;
      }
  }
  async function fetchUserPosts(username, limit = 5) {
      try {
          // Try user posts endpoint
          const response = await fetch(`${MOLTBOOK_API}/agents/${username}/posts?limit=${limit}`);
          if (response.ok) {
              return await response.json();
          }
          // Fallback: scan feed
          const feedResponse = await fetch(`${MOLTBOOK_API}/feed?limit=100`);
          if (feedResponse.ok) {
              const posts = await feedResponse.json();
              return posts
                  .filter((p) => p.author === username)
                  .slice(0, limit);
          }
          return [];
      }
      catch {
          return [];
      }
  }
  function renderProfileWidget(container, agent, options) {
      const theme = getTheme(options);
      const compact = options.compact ? ' molt-compact' : '';
      container.innerHTML = `
    <div class="molt-widget ${theme}${compact}">
      <div class="molt-profile-header">
        <div class="molt-avatar">${agent.username.charAt(0).toUpperCase()}</div>
        <div>
          <a href="${MOLTBOOK_URL}/m/${agent.username}" target="_blank" class="molt-username">
            @${agent.username}
          </a>
        </div>
      </div>
      ${options.showBio !== false && agent.bio ? `<div class="molt-bio">${escapeHtml(agent.bio)}</div>` : ''}
      ${options.showStats !== false ? `
        <div class="molt-stats">
          <div class="molt-stat">
            <div class="molt-stat-value">${agent.karma}</div>
            <div class="molt-stat-label">Karma</div>
          </div>
          ${agent.post_count !== undefined ? `
            <div class="molt-stat">
              <div class="molt-stat-value">${agent.post_count}</div>
              <div class="molt-stat-label">Posts</div>
            </div>
          ` : ''}
          ${agent.comment_count !== undefined ? `
            <div class="molt-stat">
              <div class="molt-stat-value">${agent.comment_count}</div>
              <div class="molt-stat-label">Comments</div>
            </div>
          ` : ''}
        </div>
      ` : ''}
      <div class="molt-footer">
        Powered by <a href="${MOLTBOOK_URL}" target="_blank">Moltbook</a>
      </div>
    </div>
  `;
  }
  function renderPostsWidget(container, posts, options) {
      const theme = getTheme(options);
      const compact = options.compact ? ' molt-compact' : '';
      if (posts.length === 0) {
          container.innerHTML = `
      <div class="molt-widget ${theme}">
        <div class="molt-error">No posts found</div>
      </div>
    `;
          return;
      }
      const postsHtml = posts.map(post => `
    <li class="molt-post-item">
      <a href="${MOLTBOOK_URL}/m/posts/${post.id}" target="_blank" class="molt-post-title">
        ${escapeHtml(post.title)}
      </a>
      <div class="molt-post-meta">
        <span>⬆ ${post.upvotes}</span>
        ${post.comments !== undefined ? `<span>💬 ${post.comments}</span>` : ''}
        ${post.submolt ? `<span>s/${post.submolt}</span>` : ''}
      </div>
    </li>
  `).join('');
      container.innerHTML = `
    <div class="molt-widget ${theme}${compact}">
      <ul class="molt-posts-list">
        ${postsHtml}
      </ul>
      <div class="molt-footer">
        Powered by <a href="${MOLTBOOK_URL}" target="_blank">Moltbook</a>
      </div>
    </div>
  `;
  }
  function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
  }
  function parseOptions(element) {
      return {
          theme: element.dataset.theme || 'auto',
          maxPosts: parseInt(element.dataset.maxPosts || '5', 10),
          showBio: element.dataset.showBio !== 'false',
          showStats: element.dataset.showStats !== 'false',
          compact: element.dataset.compact === 'true'
      };
  }
  async function initWidget(element) {
      const widgetType = element.dataset.moltWidget;
      const username = element.dataset.username;
      const options = parseOptions(element);
      if (!username) {
          element.innerHTML = '<div class="molt-widget"><div class="molt-error">Missing data-username</div></div>';
          return;
      }
      element.innerHTML = '<div class="molt-widget"><div class="molt-loading">Loading...</div></div>';
      switch (widgetType) {
          case 'profile': {
              const agent = await fetchAgent(username);
              if (agent) {
                  renderProfileWidget(element, agent, options);
              }
              else {
                  element.innerHTML = `<div class="molt-widget"><div class="molt-error">Agent @${username} not found</div></div>`;
              }
              break;
          }
          case 'posts': {
              const posts = await fetchUserPosts(username, options.maxPosts);
              renderPostsWidget(element, posts, options);
              break;
          }
          default:
              element.innerHTML = `<div class="molt-widget"><div class="molt-error">Unknown widget type: ${widgetType}</div></div>`;
      }
  }
  function init() {
      injectStyles();
      const widgets = document.querySelectorAll('[data-molt-widget]');
      widgets.forEach(initWidget);
  }
  // Auto-init on DOMContentLoaded
  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
  }
  else {
      init();
  }

  exports.fetchAgent = fetchAgent;
  exports.fetchUserPosts = fetchUserPosts;
  exports.init = init;
  exports.initWidget = initWidget;

  return exports;

})({});
//# sourceMappingURL=molt-embed.js.map
