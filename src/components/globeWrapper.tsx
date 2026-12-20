"use client";

import { useEffect, useRef, useState } from "react";
import { GlobeRenderer } from "./globeRenderer";
import { getCurrentMeridianLocation } from "@/(utils)/getCurrentMerdianLocation";
import { useDatabase } from "@/hooks/useDatabase";

export default function GlobeWrapper() {
    const meridianLongitude = useRef<number>(0);
    const { posts, loading, error, getPostsByCountry } = useDatabase();
    const [mounted, setMounted] = useState(false);

        useEffect(() => {
        getPostsByCountry("ALL");
        }, [getPostsByCountry]); 

        useEffect(() => {
        console.log(posts);
        }, [posts]);

        useEffect(() => {
            meridianLongitude.current = getCurrentMeridianLocation();
        }, [meridianLongitude])

    return (
        <div className="relative">
            <GlobeRenderer
            ref={meridianLongitude}
            data={posts}
            markerRadius={0.05} 
            earthRadius={2} 
            rotationY={0}/>
        </div>
    )
}