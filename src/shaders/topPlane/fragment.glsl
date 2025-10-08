uniform vec3 uColorStart;
uniform vec3 uColorEnd;
varying float vHeight;

void main() {
  float clampedHeight = clamp(vHeight, 0.0, 1.0);
  vec3 color = mix(uColorStart, uColorEnd, clampedHeight);
  float opacity = clampedHeight;
  gl_FragColor = vec4(0.0, 0.0, 0.0, opacity);
}