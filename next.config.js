const nextConfig = {
    poweredByHeader: false,
    // the Docker image only carries the files the server uses
    output: process.env.DOCKER_BUILD ? 'standalone' : undefined,
    serverExternalPackages: ['google-play-scraper'],
    // with MCP on, the dev log lands in .next/dev/logs and the watcher rebuilds
    // on it: an endless reload loop (Next 16.4)
    experimental: { mcpServer: false },
};

export default nextConfig;
