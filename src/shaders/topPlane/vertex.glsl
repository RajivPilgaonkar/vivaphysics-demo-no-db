uniform float uTime;
uniform float uPlaneHeight;
uniform float uElevation;
varying float vHeight;

void main()
{
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    modelPosition.z += sin(modelPosition.x*5.0 + uTime)*0.2;

    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectionPosition = projectionMatrix * viewPosition;

    gl_Position = projectionPosition;

    vHeight = (modelPosition.y - uElevation + uPlaneHeight/2.0) / uPlaneHeight;

}