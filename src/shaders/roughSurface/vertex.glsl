  varying vec3 vNormal;
  uniform float amplitude;
  uniform float frequency;

  void main() {
    // Generate a wavy displacement along the x-axis
    vec3 displaced = position;
    displaced.y += sin(displaced.x * frequency * 3.14159 / 10.0) * amplitude;

    vNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }