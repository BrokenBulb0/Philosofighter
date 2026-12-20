import { type Surface } from './pixels'
import type { Options } from '../ui/options'

function presenter(gl: WebGLRenderingContext) {
  const shader = (type: number, source: string) => {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, source)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh) || 'Shader')
    return sh
  }
  const program = gl.createProgram()!
  gl.attachShader(
    program,
    shader(
      gl.VERTEX_SHADER,
      `
 attribute vec2 pos;
 varying vec2 uv;
 void main(){
    uv=vec2(0.5+pos.x*0.5,0.5-pos.y*0.5);
    gl_Position=vec4(pos,0.0,1.0);
 }`,
    ),
  )
  gl.attachShader(
    program,
    shader(
      gl.FRAGMENT_SHADER,
      `
 precision mediump float;
 varying vec2 uv;
 uniform sampler2D canvas;
 uniform float scan;
 uniform float tube;
 void main(){
    vec2 d=uv*2.0-1.0;
    vec3 c=texture2D(canvas,uv).rgb;
    c*=1.0-scan*mod(floor(uv.y*180.0),2.0);
    c*=1.0-tube*dot(d,d)*0.16;
    c+=tube*0.026*vec3(0.16,0.5,0.8);
    gl_FragColor=vec4(c,1.0);
 }`,
    ),
  )
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('GL link')
  gl.useProgram(program)
  const p = gl.getAttribLocation(program, 'pos')
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const dir of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, dir, gl.CLAMP_TO_EDGE)
  for (const mode of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, mode, gl.NEAREST)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 320, 180, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  const scan = gl.getUniformLocation(program, 'scan'),
    tube = gl.getUniformLocation(program, 'tube')
  gl.disable(gl.DITHER)
  return (s: Surface, o: Options) => {
    gl.uniform1f(scan, o.scan * 0.09)
    gl.uniform1f(tube, o.crt ? 1 : 0)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, s.w, s.h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(s.data.buffer))
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}
export function display(el: HTMLCanvasElement, options: Options) {
  const gl = location.search.includes('canvas=2d')
    ? null
    : el.getContext('webgl', { alpha: false, depth: false, antialias: false, preserveDrawingBuffer: true })
  if (gl) {
    let paint = presenter(gl)
    el.addEventListener('webglcontextlost', (e) => e.preventDefault())
    el.addEventListener('webglcontextrestored', () => {
      paint = presenter(gl)
    })
    return (s: Surface) => {
      if (!gl.isContextLost()) paint(s, options)
    }
  }
  const ctx = el.getContext('2d', { alpha: false })!
  ctx.imageSmoothingEnabled = false
  const pixels = ctx.createImageData(320, 180)
  return (s: Surface) => {
    pixels.data.set(new Uint8ClampedArray(s.data.buffer))
    const { scan, crt } = options
    if (scan || crt)
      for (let j = 0; j < pixels.data.length; j += 4) {
        const x = (((j / 4) % 320) - 160) / 160,
          y = (Math.floor(j / 1280) - 90) / 90
        const v = (1 - (Math.floor(j / 1280) % 2 ? scan * 0.09 : 0)) * (1 - (crt ? (x * x + y * y) * 0.16 : 0))
        for (let k = 0; k < 3; k++) pixels.data[j + k] *= v
      }
    ctx.putImageData(pixels, 0, 0)
  }
}
