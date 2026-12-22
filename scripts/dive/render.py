"""Camera move of the home page scene: from Pilo's portrait into its eye.

Uses the Blender model of emindundar/astro-biometric-life-radar (branch develop, tool/art), Python 3.13, bpy 5.3.1:
python render.py <astro>/tool/art <out-dir> [frame ...]
"""
import math
import sys

import bpy
from mathutils import Vector

art, out, *only = sys.argv[1:]
sys.path.insert(0, art)
from pilo import Pilo, frame_pose  # noqa: E402
from scene import clear, render, stage  # noqa: E402

FRAMES = 28
LOOK = Vector((0, 0, 1.52))

clear()
stage(720, 4.15, look=LOOK, samples=12)
pilo = Pilo()
pose = frame_pose('gaze', 0)
pose['blink'] = 0
pilo.pose(**pose)
bpy.context.view_layer.update()

cam = bpy.context.scene.camera
start = cam.location.copy()
cam.data.type = 'PERSP'
# Same framing as the orthographic sprites at the first frame.
cam.data.angle = 2 * math.atan(4.15 / 2 / (start - LOOK).length)
cam.data.clip_start = 0.001

eye = pilo.eyes[1].matrix_world
# A spot of the pupil between its two highlights, and the way out of the eye.
target = eye @ Vector((0.012, -0.069, 0.0))
out_of_eye = (eye.to_3x3() @ Vector((0, -1, 0))).normalized()
far = (start - LOOK).length

for i in map(int, only) if only else range(FRAMES):
    t = i / (FRAMES - 1)
    near = far * (0.3 / far) ** t  # constant zoom speed
    turn = t * t * (3 - 2 * t)
    look = LOOK.lerp(target, min(1, 1 - (1 - t) ** 3))
    way = (start - LOOK).normalized().lerp(out_of_eye, turn).normalized()
    cam.location = look + way * near
    cam.rotation_euler = (look - cam.location).to_track_quat('-Z', 'Y').to_euler()
    render(f'{out}/dive_{i:03}.png')
