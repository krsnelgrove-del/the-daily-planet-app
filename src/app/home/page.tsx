/* eslint-disable @typescript-eslint/no-unused-vars */
"use client"

import { GlobeRenderer } from "@/components/globeRenderer"
import { getCurrentMeridianLocation } from "@/(utils)/getCurrentMerdianLocation"
import { useEffect, useRef, useState } from "react"
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDatabase } from "@/hooks/useDatabase";

export default function Home() {
    const { posts, loading, getPostsByCountry } = useDatabase();
    
    const meridianLongitude = useRef<number>(0);
    const hasLoadedCache = useRef(false);

    const visitedOrigin = useLocalStorage("hasVisited", "false");
    const userID = useLocalStorage("cached_UserID", "");

    const hasVisited = visitedOrigin === "true";


    //set meridian location
    useEffect(() => {
       meridianLongitude.current = getCurrentMeridianLocation();
    }, [meridianLongitude])

    return (
    <main className="relative h-dvh overflow-hidden">
        <GlobeRenderer ref={meridianLongitude} markerRadius={0.05} earthRadius={2} rotationY={0}/>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-4 py-8 text-center text-white drop-shadow-md">
        <header>
          <h1 className="mb-4 text-4xl font-bold">The Daily Planet</h1>
          <p className="mb-2 text-lg">
            An app that displays the most recent stories on a 3D interactable globe of Earth.
          </p>
          <p className="text-sm">Click and drag to rotate the globe. Scroll to zoom in and out.</p>
        </header>

        <footer className="text-sm">
          {/* <a
            href="https://developer.nytimes.com"
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto underline-offset-2 hover:underline"
          >
            Data provided by The New York Times API.
          </a> */}
        </footer>
      </div>
    </main>
    )

}


