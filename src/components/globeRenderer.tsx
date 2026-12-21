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
let needsRaycast = false;


function ConvertCoordinatesToCartesian(earthRadius: number, lat: number, lon: number, rho: number): THREE.Vector3 {
    const x = earthRadius * (Math.cos(lat) * Math.cos(lon));
    const y = earthRadius * (Math.cos(lat) * Math.sin(lon));
    const z = earthRadius * (Math.sin(lat));

    return new THREE.Vector3(x, y, z);
}

export function GlobeRenderer({ markerRadius, earthRadius, rotationX, rotationY, rotationZ, ref, data}: RendererProps): ReactNode {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const mouseCursorRAW = useRef<HTMLParagraphElement>(null)
    const [renderCamera, setRenderCamera] = useState<THREE.PerspectiveCamera | null>(null)
    const hoveredObject = useRef<THREE.Object3D | null>(null);

    const [activePlot, setActivePlot] = useState<THREE.Object3D | null>(null);


    const rotationMagnitude = new THREE.Vector3(
        rotationX ? rotationX : 0, 
        rotationY ? rotationY : 0, 
        rotationZ ? rotationZ : 0
    )
        
    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const handlePointerMove = (e: PointerEvent) => {
            pointerPosition.x = (e.clientX / window.innerWidth) * 2 - 1;
            pointerPosition.y = -(e.clientY / window.innerHeight) * 2 + 1;
            needsRaycast = true;

            if (mouseCursorRAW.current) {
                mouseCursorRAW.current.textContent = `${pointerPosition.x.toFixed(2)}, ${pointerPosition.y.toFixed(2)}`;
            }
        };
        
        window.addEventListener("pointermove", handlePointerMove);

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

        // Plotpoint mesh (using MeshBasicMaterial instead of PointsMaterial for proper mesh raycasting)
        const plotMesh = new THREE.SphereGeometry(markerRadius, 32, 32);
        const plotMaterial = new THREE.MeshBasicMaterial({
            color: new THREE.Color(1, 0, 0),
        })

        // Add to scene
        const objectGroup = new THREE.Group();
        const plotsGroup = new THREE.Group();

        objectGroup.add(earth);

        // Plots
        data.map((post) => {
            const country = post.country;
            
            
            const plot = new THREE.Mesh(plotMesh, plotMaterial);
            const coords: THREE.Vector3 = ConvertCoordinatesToCartesian(earthRadius * (1 + markerRadius), 5 * i, 3 * i, 5 * i);
            plot.position.set(coords.x, coords.y, coords.z);
            plotsGroup.add(plot);
            
        })

        objectGroup.add(plotsGroup);
        scene.add(objectGroup);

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

        // Sizing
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
            objectGroup.rotation.x = timer.getElapsed() * rotationMagnitude.x
            objectGroup.rotation.y = timer.getElapsed() * rotationMagnitude.y
            objectGroup.rotation.z = timer.getElapsed() * rotationMagnitude.z

            if (needsRaycast) {
                needsRaycast = false;
                raycast.setFromCamera(pointerPosition, camera);

                const hits = raycast.intersectObjects(plotsGroup.children, false);

                if (hits.length > 0) {
                    const target = hits[0].object;



                    if (hoveredObject.current !== target) {
                        if (hoveredObject.current) {

                            onHoverOut(hoveredObject.current);
                            hoveredObject.current = target;
                        }

                        hoveredObject.current = target;
                        onHoverIn(target);
                    }
                } else {
                    if (hoveredObject.current) {

                        onHoverOut(hoveredObject.current);
                        hoveredObject.current = null;
                    }
                }
            }
            setActivePlot(hoveredObject.current);
            controls.update()
            renderer.render(scene, camera)
            frameId = window.requestAnimationFrame(tick)
        }
        tick()

        return () => {
            window.cancelAnimationFrame(frameId)
            window.removeEventListener('resize', resize)
            timer.dispose() 
            controls.dispose()
            gui.destroy()
            earthGeometry.dispose()
            earthMaterial.dispose()
            plotMesh.dispose()
            plotMaterial.dispose()
            renderer.dispose()
            window.removeEventListener("pointermove", handlePointerMove);
            setRenderCamera(null)
        }

    }, [earthRadius, markerRadius, ref, rotationMagnitude.x, rotationMagnitude.y, rotationMagnitude.z, rotationX, rotationY, rotationZ])

    return (
  <div className="relative w-full h-full">
    <canvas ref={canvasRef} className="fixed top-0 left-0 outline-none" />
    <div className="flex flex-col absolute bottom-0 left-0 text-white text-xs p-2">
      <p ref={mouseCursorRAW} className="flex absolute bottom-0"></p>
    </div>
    
    {
      renderCamera && activePlot !== null ? (
        data.map((post) => (
          <PopupBlip
            key={post._id}
            mesh={activePlot}
            camera={renderCamera}
            post={post}
          />
        ))
      ) : (
        <div />
      )
    }

  </div>
)
}

function onHoverOut(obj: THREE.Object3D) {
    obj.scale.set(1, 1, 1);
}

function onHoverIn(obj: THREE.Object3D) {
    obj.scale.set(2, 2, 2);
}