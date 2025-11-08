import type { AppProps } from "next/app";
import Head from "next/head";
import "@/styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>SleepTech Insider</title>
        <meta
          name="description"
          content="Your daily digest of sleep technology gadgets, trackers, and routines."
        />
      </Head>
      <Component {...pageProps} />
    </>
  );
}

