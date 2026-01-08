import type {NextConfig} from "next";
import NextBundleAnalyzer from "@next/bundle-analyzer";

const nextConfig: NextConfig = {
    typedRoutes: true,
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "lh3.googleusercontent.com",
            },
            {
                protocol: "https",
                hostname: "media.licdn.com",
            },
        ]
    },
    experimental: {
        authInterrupts: true,
        typedEnv: true,
    },
};

const withBundleAnalyzer = NextBundleAnalyzer({enabled: process.env.ANALYZE === "true"});

export default withBundleAnalyzer(nextConfig);