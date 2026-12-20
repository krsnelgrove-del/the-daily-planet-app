"use client";

import { useEffect, useRef, useState } from "react";
import { GlobeRenderer } from "./globeRenderer";
import { getCurrentMeridianLocation } from "@/(utils)/getCurrentMerdianLocation";


type PostsMap = Record<string, string[]>;

export default function GlobeWrapper({ initData }: { initData: PostsMap }) {
    const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
    const activePosts = hoveredCountry ? initData[hoveredCountry] || []: [];
    const meridianLongitude = useRef<number>(0);

    

        useEffect(() => {
           meridianLongitude.current = getCurrentMeridianLocation();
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