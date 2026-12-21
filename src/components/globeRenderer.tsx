"use client"

import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import GUI from 'lil-gui'
import earthVertexShader from "@/(shaders)/earth/vertex.glsl"
import earthFragmentShader from "@/(shaders)/earth/fragment.glsl"
import { ReactNode, useEffect, useRef, useState } from 'react'

import DayTexture from "../textures/earth/day.jpg";
import NightTexture from "../textures/earth/night.jpg"
import SpecularTexture from "../textures/earth/specularClouds.jpg"
import PopupBlip from './popupBlip'
import ExpandedCard from './expandedCard'
import { Post } from '@/hooks/useDatabase'

export interface RendererProps {
    markerRadius: number,
    earthRadius: number,
    rotationX?: number,
    rotationY?: number,
    rotationZ?: number,
    ref: React.RefObject<number>,
    data: Post[],
}

const raycast = new THREE.Raycaster();
const pointerPosition = new THREE.Vector2();
const CLICK_DRAG_TOLERANCE_PX = 5;

/**
 * Lat/lon in degrees → position on a three.js SphereGeometry (Y-up).
 * Matches SphereGeometry's default UVs with an equirectangular texture,
 * so a marker sits on the same spot as the country in your day texture.
 */
export function latLonToVector3(lat: number, lon: number, radius: number, target = new THREE.Vector3()) {
    const phi = THREE.MathUtils.degToRad(lat);
    const lambda = THREE.MathUtils.degToRad(lon);
    return target.set(
        radius * Math.cos(phi) * Math.cos(lambda),
        radius * Math.sin(phi),
        -radius * Math.cos(phi) * Math.sin(lambda),
    );
}

function postOf(obj: THREE.Object3D | null): Post | null {
    return (obj?.userData.post as Post | undefined) ?? null;
}

export function GlobeRenderer({ markerRadius, earthRadius, rotationX, rotationY, rotationZ, ref, data }: RendererProps): ReactNode {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const mouseCursorRAW = useRef<HTMLParagraphElement>(null)
    const [renderCamera, setRenderCamera] = useState<THREE.PerspectiveCamera | null>(null)

    // Scene objects that the markers effect needs to reach
    const earthRef = useRef<THREE.Mesh | null>(null)
    const plotsGroupRef = useRef<THREE.Group | null>(null)

    const hoveredObject = useRef<THREE.Object3D | null>(null);
    const [hoveredPlot, setHoveredPlot] = useState<THREE.Object3D | null>(null);  // preview popup
    const [pinnedPlot, setPinnedPlot] = useState<THREE.Object3D | null>(null);    // clicked, interactive popup
    const [expandedPost, setExpandedPost] = useState<Post | null>(null);          // full card

    const rotX = rotationX ?? 0
    const rotY = rotationY ?? 0
    const rotZ = rotationZ ?? 0

    // ---- Scene setup (runs once per size / rotation change, NOT per data change) ----
    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        let needsRaycast = false;

        // Returns the marker under the pointer, or null.
        // The earth is included in the test so markers behind the globe can't be hovered.
        const pickMarker = (camera: THREE.Camera): THREE.Object3D | null => {
            raycast.setFromCamera(pointerPosition, camera);
            const hits = raycast.intersectObjects([earth, plotsGroup], true);
            const first = hits[0]?.object ?? null;
            return postOf(first) ? first : null;
        };

        const setPointer = (e: PointerEvent) => {
            pointerPosition.x = (e.clientX / window.innerWidth) * 2 - 1;
            pointerPosition.y = -(e.clientY / window.innerHeight) * 2 + 1;
        };

        const handlePointerMove = (e: PointerEvent) => {
            setPointer(e);
            needsRaycast = true;
            if (mouseCursorRAW.current) {
                mouseCursorRAW.current.textContent = `${pointerPosition.x.toFixed(2)}, ${pointerPosition.y.toFixed(2)}`;
            }
        };

        // Click = pointerdown + pointerup without dragging (so orbiting doesn't count as a click)
        let downX = 0, downY = 0;
        const handlePointerDown = (e: PointerEvent) => { downX = e.clientX; downY = e.clientY; };
        const handlePointerUp = (e: PointerEvent) => {
            if (Math.hypot(e.clientX - downX, e.clientY - downY) > CLICK_DRAG_TOLERANCE_PX) return;
            setPointer(e);
            setPinnedPlot(pickMarker(camera)); // clicking empty space un-pins
        };

        window.addEventListener("pointermove", handlePointerMove);
        // Listen on the canvas, not window, so clicks inside popups don't reach the globe
        canvas.addEventListener("pointerdown", handlePointerDown);
        canvas.addEventListener("pointerup", handlePointerUp);

        const gui = new GUI()
        const scene = new THREE.Scene()
        const textureLoader = new THREE.TextureLoader()

        // Textures
        const earthDayTexture2D = textureLoader.load(DayTexture.src);
        const earthNightTexture2D = textureLoader.load(NightTexture.src);
        const earthSpecularTexture2D = textureLoader.load(SpecularTexture.src);
        earthDayTexture2D.colorSpace = THREE.SRGBColorSpace;
        earthNightTexture2D.colorSpace = THREE.SRGBColorSpace;

        // Lighting
        const dirLight = new THREE.DirectionalLight("#FFFFFF", 2);
        scene.add(dirLight);

        // Earth mesh
        const earthGeometry = new THREE.SphereGeometry(earthRadius, 64, 64)
        const earthMaterial = new THREE.ShaderMaterial({
            vertexShader: earthVertexShader,
            fragmentShader: earthFragmentShader,
            uniforms: {
                uDayTexture: { value: earthDayTexture2D },
                uNightTexture: { value: earthNightTexture2D },
                uSpecularTexture: { value: earthSpecularTexture2D },
                uLightDirection: { value: new THREE.Vector3(1, 0, 0) },
                uLightColor: { value: new THREE.Vector3(2, 1.4, 1) },
                uShininess: { value: 50 },
                uSolarMeridianLongitude: { value: -ref.current },
            }
        })
        const earth = new THREE.Mesh(earthGeometry, earthMaterial);

        const objectGroup = new THREE.Group();
        const plotsGroup = new THREE.Group();
        objectGroup.add(earth);
        objectGroup.add(plotsGroup);
        scene.add(objectGroup);

        earthRef.current = earth
        plotsGroupRef.current = plotsGroup

        // Camera
        const camera = new THREE.PerspectiveCamera(25, window.innerWidth / window.innerHeight, 0.1, 100)
        camera.position.set(12, 5, 4)
        scene.add(camera)
        setRenderCamera(camera)

        // Controls
        const controls = new OrbitControls(camera, canvas)
        controls.enableDamping = true

        // Renderer
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
        renderer.setClearColor('#000011')

        const resize = () => {
            camera.aspect = window.innerWidth / window.innerHeight
            camera.updateProjectionMatrix()
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
            renderer.setSize(window.innerWidth, window.innerHeight)
        }
        resize()
        window.addEventListener('resize', resize)

        // Animation
        const timer = new THREE.Timer()
        let frameId = 0

        const tick = () => {
            timer.update()
            const t = timer.getElapsed()
            objectGroup.rotation.set(t * rotX, t * rotY, t * rotZ)

            if (needsRaycast) {
                needsRaycast = false;
                const target = pickMarker(camera);

                if (hoveredObject.current !== target) {
                    if (hoveredObject.current) onHoverOut(hoveredObject.current);
                    if (target) onHoverIn(target);
                    hoveredObject.current = target;
                    setHoveredPlot(target); // only when it changes, not every frame
                }
            }

            controls.update()
            renderer.render(scene, camera)
            frameId = window.requestAnimationFrame(tick)
        }
        tick()

        return () => {
            window.cancelAnimationFrame(frameId)
            window.removeEventListener('resize', resize)
            window.removeEventListener("pointermove", handlePointerMove);
            canvas.removeEventListener("pointerdown", handlePointerDown);
            canvas.removeEventListener("pointerup", handlePointerUp);
            timer.dispose()
            controls.dispose()
            gui.destroy()
            earthGeometry.dispose()
            earthMaterial.dispose()
            earthDayTexture2D.dispose()
            earthNightTexture2D.dispose()
            earthSpecularTexture2D.dispose()
            renderer.dispose()
            earthRef.current = null
            plotsGroupRef.current = null
            hoveredObject.current = null
            setHoveredPlot(null)
            setPinnedPlot(null)
            setRenderCamera(null)
        }
    }, [earthRadius, ref, rotX, rotY, rotZ])

    // ---- Markers (rebuilt whenever the posts change) ----
    useEffect(() => {
        const plotsGroup = plotsGroupRef.current
        if (!plotsGroup) return

        const geometry = new THREE.SphereGeometry(markerRadius, 16, 16);
        const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0, 0) });

        for (const post of data) {
            if (!post.location) continue; // country we couldn't place
            const plot = new THREE.Mesh(geometry, material);
            latLonToVector3(post.location.lat, post.location.lon, earthRadius + markerRadius, plot.position);
            plot.userData.post = post; // link mesh → post for hover/click
            plotsGroup.add(plot);
        }

        return () => {
            plotsGroup.clear();
            geometry.dispose();
            material.dispose();
            hoveredObject.current = null;
            setHoveredPlot(null);
            setPinnedPlot(null);
        }
    }, [data, earthRadius, markerRadius, renderCamera])

    const hoveredPost = postOf(hoveredPlot)
    const pinnedPost = postOf(pinnedPlot)

    return (
        <div className="relative w-full h-full">
            <canvas ref={canvasRef} className="fixed top-0 left-0 outline-none" />
            <div className="flex flex-col absolute bottom-0 left-0 text-white text-xs p-2">
                <p ref={mouseCursorRAW} className="flex absolute bottom-0"></p>
            </div>

            {/* Hover preview (not clickable; it vanishes when the pointer leaves the marker) */}
            {renderCamera && hoveredPlot && hoveredPost && hoveredPlot !== pinnedPlot && (
                <PopupBlip key={`hover-${hoveredPost._id}`} mesh={hoveredPlot} camera={renderCamera} post={hoveredPost} />
            )}

            {/* Pinned popup (clicked marker) with a working "Read more" button */}
            {renderCamera && pinnedPlot && pinnedPost && (
                <PopupBlip
                    key={`pinned-${pinnedPost._id}`}
                    mesh={pinnedPlot}
                    camera={renderCamera}
                    post={pinnedPost}
                    interactive
                    onReadMore={() => setExpandedPost(pinnedPost)}
                    onClose={() => setPinnedPlot(null)}
                />
            )}

            {expandedPost && (
                <ExpandedCard post={expandedPost} onClose={() => setExpandedPost(null)} />
            )}
        </div>
    )
}

function onHoverOut(obj: THREE.Object3D) {
    obj.scale.set(1, 1, 1);
}

function onHoverIn(obj: THREE.Object3D) {
    obj.scale.set(2, 2, 2);
}