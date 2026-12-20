"use client";

import { useEffect, useRef } from "react";
import { GlobeRenderer } from "./globeRenderer";
import { getCurrentMeridianLocation } from "@/(utils)/getCurrentMerdianLocation";
import { useDatabase } from "@/hooks/useDatabase";

export default function GlobeWrapper() {
    const meridianLongitude = useRef<number>(0);
    const { posts, loading, error, getPostsByCountry } = useDatabase();


        useEffect(() => {
            meridianLongitude.current = getCurrentMeridianLocation();
            
            getPostsByCountry("US");
            console.log(posts);
            
        }, [meridianLongitude])

    return (
        <div className="relative">
            <GlobeRenderer
            ref={meridianLongitude} 
            markerRadius={0.05} 
            earthRadius={2} 
            rotationY={0}/>
        </div>
    )
}