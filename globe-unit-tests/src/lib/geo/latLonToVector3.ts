import * as THREE from 'three'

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
