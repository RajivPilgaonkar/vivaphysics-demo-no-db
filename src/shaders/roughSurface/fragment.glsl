 varying vec3 vNormal;

void main() {
  float shade = dot(normalize(vNormal), vec3(0.5, 0.5, 1.0));
  gl_FragColor = vec4(vec3(shade), 1.0);
}