
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

uniform sampler2D uDayTexture;
uniform sampler2D uNightTexture;
uniform sampler2D uSpecularTexture;
uniform vec3 uLightColor;
uniform vec3 uLightDirection;
uniform float uShininess;
uniform float uSolarMeridianLongitude;

void main()
{
    //view
    vec3 viewDirection = normalize(vPosition - cameraPosition);
    vec3 normal = normalize(vNormal);
    
    float c = cos(uSolarMeridianLongitude);
    float s = sin(uSolarMeridianLongitude);
    mat3 rotY = mat3(
        c, 0.0, s,
        0.0, 1.0, 0.0,
        -s, 0.0, c
    );
    vec3 lightDirection = normalize(rotY * (uLightDirection));

    //sun
    float sunDot = dot(normal, lightDirection);
    float dayFactor = smoothstep(-0.15, 0.25, sunDot);

    //diffuse colormapping
    float diff = max(dot(normal, lightDirection), 0.0);
    vec3 dayCol = texture(uDayTexture, vUv).rgb * max(sunDot, 0.05);
    vec3 nightCol = texture(uNightTexture, vUv).rgb;
    vec3 diffuse = mix(nightCol, dayCol, dayFactor);

    vec3 finalDiffuse = diff * diffuse;

    //spec
    vec3 reflectDir = reflect(lightDirection, normal);
    float spec = pow(max(dot(viewDirection, reflectDir), 0.0), uShininess);
    float specMapColor = texture(uSpecularTexture, vUv).r;
    vec3 specular = spec * uLightColor * specMapColor;


    // Final 
    gl_FragColor = vec4(diffuse + specular, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}