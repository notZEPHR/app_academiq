import type {NextConfig} from "next";
import NextBundleAnalyzer from "@next/bundle-analyzer";

const nextConfig: NextConfig = {
    typedRoutes: true,
    experimental: {
        typedEnv: true,
    },
};

const withBundleAnalyzer = NextBundleAnalyzer({enabled: process.env.ANALYZE === "true"});

export default withBundleAnalyzer(nextConfig);