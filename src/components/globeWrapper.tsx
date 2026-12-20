"use client";

import { useEffect, useRef, useState } from "react";
import { GlobeRenderer } from "./globeRenderer";
import { getCurrentMeridianLocation } from "@/(utils)/getCurrentMerdianLocation";
import { useDatabase } from "@/hooks/useDatabase";


type PostsMap = Record<string, string[]>;

export default function GlobeWrapper({ initData }: { initData: PostsMap }) {
    const { posts, loading, getPostsByCountry } = useDatabase();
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