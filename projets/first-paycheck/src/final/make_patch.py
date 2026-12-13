"""Align an edited variant onto its base frame and keep only the changed region inside a box.
usage: python3 make_patch.py base.png variant.png out_patch.png x0 y0 x1 y1 [feather_px]
Box is in base-image pixels. Output: RGBA PNG, same size as base, transparent outside the change.
Prints the alignment error so a drifting edit can be rejected."""
import sys
import cv2, numpy as np

base_p, var_p, out_p = sys.argv[1:4]
x0, y0, x1, y1 = map(int, sys.argv[4:8])
feather = int(sys.argv[8]) if len(sys.argv) > 8 else 18
B = cv2.imread(base_p); V = cv2.imread(var_p)
if V.shape != B.shape: V = cv2.resize(V, (B.shape[1], B.shape[0]), interpolation=cv2.INTER_AREA)
# ECC affine alignment on a downscaled grey copy, using the area OUTSIDE the box (should be unchanged)
s = 0.25
gb = cv2.cvtColor(cv2.resize(B, None, fx=s, fy=s), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
gv = cv2.cvtColor(cv2.resize(V, None, fx=s, fy=s), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
m = np.ones_like(gb, np.uint8); m[int(y0 * s):int(y1 * s), int(x0 * s):int(x1 * s)] = 0
W = np.eye(2, 3, dtype=np.float32)
try:
    _, W = cv2.findTransformECC(gb, gv, W, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), m, 5)
except cv2.error as e:
    print("ECC failed:", e)
W[:, 2] /= s
Va = cv2.warpAffine(V, W, (B.shape[1], B.shape[0]), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
# residual outside box (mean abs diff, 0-255) = how much the rest of the frame drifted
out = np.ones(B.shape[:2], bool); out[y0:y1, x0:x1] = False
resid = float(np.abs(Va.astype(int) - B.astype(int)).mean(2)[out].mean())
# changed region inside the box
d = np.abs(Va.astype(int) - B.astype(int)).max(2).astype(np.float32)
mask = np.zeros(B.shape[:2], np.float32)
sub = (d[y0:y1, x0:x1] > 22).astype(np.uint8)
sub = cv2.morphologyEx(sub, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
sub = cv2.dilate(sub, np.ones((feather, feather), np.uint8))
mask[y0:y1, x0:x1] = sub
# soft box falloff so nothing hard-edges at the box border
box = np.zeros_like(mask); pad = feather
box[y0 + pad:y1 - pad, x0 + pad:x1 - pad] = 1
box = cv2.GaussianBlur(box, (0, 0), feather / 2)
mask = cv2.GaussianBlur(mask, (0, 0), feather / 2) * box
rgba = np.dstack([Va, (np.clip(mask, 0, 1) * 255).astype(np.uint8)])
cv2.imwrite(out_p, rgba)
print(f"{out_p}: drift outside box {resid:.1f}/255, changed px in box {int(sub.sum())}, affine shift ({W[0,2]:.1f},{W[1,2]:.1f})")
