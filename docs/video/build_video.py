"""
Sinemus Screen — Video Demo Production Script v2
=================================================
Produces: docs/video/sinemus-expo-demo-final.mp4
Specs:    1920x1080, 60 fps, H.264 (yuv420p) + AAC stereo (44100 Hz, 192k)
Design:   Obsidian Dark Cinema (#000000 canvas, #0066FF Electric Royal Blue,
          Outfit Bold / Plus Jakarta Sans Bold / JetBrains Mono SemiBold)
Audio:    Indonesian Female VO (id-ID-GadisNeural) + Dark Cinematic BGM w/ Auto-Ducking
"""

import argparse
import json
import math
import os
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg

# ─────────────────────────────────────────────────────────────────────────────
# PATHS & CONSTANTS
# ─────────────────────────────────────────────────────────────────────────────
BASE         = r"d:/Projects/sinemus-expo/docs/video"
ASSETS       = os.path.join(BASE, "assets")
FONTS_DIR    = os.path.join(BASE, "fonts")
OUTPUT       = os.path.join(BASE, "sinemus-expo-demo-final.mp4")

SCRATCH_AUDIO = r"C:/Users/Lenovo/.gemini/antigravity/brain/e69ef853-cb94-45dc-85b7-5ea811bd4a34/scratch/audio"
TIMELINE_JSON = os.path.join(SCRATCH_AUDIO, "timeline.json")
AUDIO_MASTER  = os.path.join(SCRATCH_AUDIO, "audio_master.wav")

FONT_DISPLAY = os.path.join(FONTS_DIR, "Outfit-Bold.ttf")
FONT_BODY    = os.path.join(FONTS_DIR, "PlusJakartaSans-Bold.ttf")
FONT_MONO    = os.path.join(FONTS_DIR, "JetBrainsMono-SemiBold.ttf")

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

W, H = 1920, 1080
FPS  = 60

BLACK  = (0, 0, 0)
BLUE   = (0, 102, 255)    # #0066FF Sinemus Electric Royal Blue
CYAN   = (56, 189, 248)   # #38BDF8 Active status dot
WHITE  = (255, 255, 255)
CARD   = (18, 18, 18)     # #121212
ELEV   = (26, 26, 26)     # #1A1A1A
BORDER = (46, 46, 46)     # #2E2E2E
MUTED  = (163, 163, 163)  # #A3A3A3

ASSET_01 = os.path.join(ASSETS, "01-event-browse.mp4")
ASSET_02 = os.path.join(ASSETS, "02-seat-checkout-qr.mp4")
ASSET_03 = os.path.join(ASSETS, "03-venue-scanner.mp4")
ASSET_04 = os.path.join(ASSETS, "04-vod-streaming.mp4")


# ─────────────────────────────────────────────────────────────────────────────
# EASING & MATH HELPERS
# ─────────────────────────────────────────────────────────────────────────────
def clamp01(x):
    return 0.0 if x < 0.0 else (1.0 if x > 1.0 else x)

def ease_in_out(t):
    t = clamp01(t)
    return t * t * (3.0 - 2.0 * t)

def ease_out_cubic(t):
    t = clamp01(t)
    return 1.0 - (1.0 - t) ** 3

def lerp(a, b, t):
    return a + (b - a) * t

def load_font(path, size):
    return ImageFont.truetype(path, size)


# ─────────────────────────────────────────────────────────────────────────────
# ALPHA COMPOSITING & PERSPECTIVE TRANSFORM
# ─────────────────────────────────────────────────────────────────────────────
def alpha_blend_rgba_onto_rgb(dst_rgb, src_rgba, x0, y0, opacity=1.0):
    """Fast uint16 integer alpha blend of src_rgba onto dst_rgb (H,W,3 uint8) at (x0, y0)."""
    sh, sw = src_rgba.shape[:2]
    dh, dw = dst_rgb.shape[:2]

    sx0 = max(0, -x0)
    sy0 = max(0, -y0)
    dx0 = max(0, x0)
    dy0 = max(0, y0)
    cw = min(sw - sx0, dw - dx0)
    ch = min(sh - sy0, dh - dy0)
    if cw <= 0 or ch <= 0:
        return

    src_crop = src_rgba[sy0:sy0+ch, sx0:sx0+cw]
    if opacity >= 0.999:
        a = src_crop[:, :, 3:4].astype(np.uint16)
    else:
        a = (src_crop[:, :, 3:4].astype(np.uint16) * int(round(opacity * 256))) >> 8
    inv_a = 255 - a
    dst_crop = dst_rgb[dy0:dy0+ch, dx0:dx0+cw].astype(np.uint16)
    blended = (dst_crop * inv_a + src_crop[:, :, :3].astype(np.uint16) * a + 127) // 255
    dst_rgb[dy0:dy0+ch, dx0:dx0+cw] = blended.astype(np.uint8)


def find_perspective_coeffs(dst_pts, src_pts):
    """Compute 8-parameter perspective coefficients for PIL Image.transform."""
    matrix = []
    for p1, p2 in zip(dst_pts, src_pts):
        matrix.append([p1[0], p1[1], 1, 0, 0, 0, -p2[0]*p1[0], -p2[0]*p1[1]])
        matrix.append([0, 0, 0, p1[0], p1[1], 1, -p2[1]*p1[0], -p2[1]*p1[1]])
    A = np.array(matrix, dtype=np.float64)
    B = np.array(src_pts, dtype=np.float64).reshape(8)
    res = np.linalg.solve(A, B)
    return res.tolist()


def apply_3d_tilt_pil(pil_rgba, yaw_deg=0.0, pitch_deg=1.5):
    """
    Apply subtle 3D perspective trapezoid tilt to a PIL RGBA image.
    Returns (tilted_pil_rgba, out_w, out_h).
    """
    w, h = pil_rgba.size
    if abs(yaw_deg) < 0.05 and abs(pitch_deg) < 0.05:
        return pil_rgba, w, h

    # Project 4 corners using simple 3D rotation around center + focal length
    f = 2400.0
    yaw = math.radians(yaw_deg)
    pitch = math.radians(pitch_deg)
    cy_cos, sy_sin = math.cos(yaw), math.sin(yaw)
    cp_cos, sp_sin = math.cos(pitch), math.sin(pitch)

    corners = [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]
    proj = []
    for x, y in corners:
        # Yaw around Y
        x1 = x * cy_cos
        z1 = -x * sy_sin
        # Pitch around X
        y2 = y * cp_cos - z1 * sp_sin
        z2 = y * sp_sin + z1 * cp_cos
        s = f / (f + z2)
        proj.append((x1 * s, y2 * s))

    min_x = min(p[0] for p in proj)
    max_x = max(p[0] for p in proj)
    min_y = min(p[1] for p in proj)
    max_y = max(p[1] for p in proj)

    pad = 8
    out_w = int(math.ceil(max_x - min_x)) + pad * 2
    out_h = int(math.ceil(max_y - min_y)) + pad * 2
    dst_pts = [(p[0] - min_x + pad, p[1] - min_y + pad) for p in proj]
    src_pts = [(0, 0), (w, 0), (w, h), (0, h)]

    coeffs = find_perspective_coeffs(dst_pts, src_pts)
    warped = pil_rgba.transform((out_w, out_h), Image.Transform.PERSPECTIVE, coeffs, resample=Image.Resampling.BILINEAR)
    return warped, out_w, out_h


# ─────────────────────────────────────────────────────────────────────────────
# KINETIC TYPOGRAPHY ENGINE (WORD-BY-WORD REVEAL, CACHEABLE)
# ─────────────────────────────────────────────────────────────────────────────
class KineticPhraseCache:
    """
    Pre-renders each word token in a phrase as a crisp RGBA sprite (with shadow),
    computes multi-line centered wrapping layout, and composites progressive
    word-by-word reveal smoothly at 60 fps.
    """
    def __init__(self, phrases, font_size=64, max_width=1380, line_spacing=1.22, center_y=540):
        self.font = load_font(FONT_DISPLAY, font_size)
        self.font_size = font_size
        self.max_width = max_width
        self.line_h = int(font_size * line_spacing)
        self.center_y = center_y
        self.phrases = []

        dummy = Image.new("RGBA", (10, 10))
        dd = ImageDraw.Draw(dummy)
        space_bb = dd.textbbox((0, 0), " ", font=self.font)
        space_w = max(int(font_size * 0.28), space_bb[2] - space_bb[0])

        for ph in phrases:
            # Wrap tokens into lines
            lines = []
            cur_line = []
            cur_w = 0
            for tok in ph["tokens"]:
                w_txt = tok["word"]
                bb = dd.textbbox((0, 0), w_txt, font=self.font)
                tw = bb[2] - bb[0]
                add_w = tw if not cur_line else (space_w + tw)
                if cur_line and (cur_w + add_w > self.max_width):
                    lines.append((cur_line, cur_w))
                    cur_line = [(tok, tw)]
                    cur_w = tw
                else:
                    cur_line.append((tok, tw))
                    cur_w += add_w
            if cur_line:
                lines.append((cur_line, cur_w))

            total_h = len(lines) * self.line_h
            start_y = self.center_y - total_h // 2

            word_sprites = []
            for li, (line_toks, lw) in enumerate(lines):
                x = (W - lw) // 2
                y = start_y + li * self.line_h
                for tok, tw in line_toks:
                    color = BLUE if tok["highlight"] else WHITE
                    sprite, ox, oy = self._render_word_sprite(tok["word"], color)
                    word_sprites.append({
                        "sprite": sprite,
                        "x": x - ox,
                        "y": y - oy,
                        "start_s": tok["start_s"],
                        "end_s": tok["end_s"],
                    })
                    x += tw + space_w

            self.phrases.append({
                "start_s": ph["start_s"],
                "end_s": ph["end_s"],
                "words": word_sprites,
            })

    def _render_word_sprite(self, text, color):
        pad = 16
        dummy = Image.new("RGBA", (10, 10))
        dd = ImageDraw.Draw(dummy)
        bb = dd.textbbox((0, 0), text, font=self.font)
        tw = bb[2] - bb[0] + pad * 2
        th = bb[3] - bb[1] + pad * 2

        # Soft dark drop-shadow layer for contrast over UI
        sh = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh)
        sd.text((pad - bb[0], pad - bb[1] + 4), text, font=self.font, fill=(0, 0, 0, 210))
        sh = sh.filter(ImageFilter.GaussianBlur(radius=4))

        fg = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        fd = ImageDraw.Draw(fg)
        fd.text((pad - bb[0], pad - bb[1]), text, font=self.font, fill=(*color, 255))

        comp = Image.alpha_composite(sh, fg)
        return np.array(comp), pad - bb[0], pad - bb[1]

    def draw(self, dst_rgb, t_act):
        for idx, ph in enumerate(self.phrases):
            next_start = self.phrases[idx + 1]["start_s"] if idx + 1 < len(self.phrases) else (ph["end_s"] + 0.14)
            hard_end = min(ph["end_s"], next_start)
            if t_act < ph["start_s"] or t_act >= hard_end:
                continue
            ph_fade = 1.0
            if hard_end - t_act < 0.08:
                ph_fade = clamp01((hard_end - t_act) / 0.08)

            for ws in ph["words"]:
                appear = ws["start_s"] - 0.04
                if t_act < appear:
                    continue
                p = ease_out_cubic((t_act - appear) / 0.14)
                dy = int(round((1.0 - p) * 16.0))
                alpha = p * ph_fade
                if alpha > 0.02:
                    alpha_blend_rgba_onto_rgb(dst_rgb, ws["sprite"], ws["x"], ws["y"] + dy, opacity=alpha)


# ─────────────────────────────────────────────────────────────────────────────
# VIDEO ASSET STREAMER (FAST SEQUENTIAL / RANDOM ACCESS VIA FFMPEG)
# ─────────────────────────────────────────────────────────────────────────────
class AssetClipReader:
    """Decodes an MP4 file sequentially via FFmpeg pipe; supports monotonic time lookup cleanly."""
    def __init__(self, path, target_w=1920, target_h=1080):
        self.path = path
        self.w = target_w
        self.h = target_h
        self.frame_bytes = target_w * target_h * 3
        self.proc = None
        self.cur_idx = -1
        self.cur_frame = None
        self.next_idx = -1
        self.next_frame = None
        self.fps = 60.0

    def _open(self, start_s=0.0):
        self.close()
        cmd = [FFMPEG, "-hide_banner", "-loglevel", "error"]
        if start_s > 0.05:
            cmd += ["-ss", f"{start_s:.3f}"]
        cmd += [
            "-i", self.path,
            "-vf", f"scale={self.w}:{self.h}:flags=bilinear,fps={self.fps}",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-"
        ]
        self.proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=self.frame_bytes * 4)
        base_idx = int(round(start_s * self.fps)) if start_s > 0.05 else 0
        self.cur_idx = base_idx - 1
        self.next_idx = base_idx - 1
        self.cur_frame = None
        self.next_frame = None

    def _read_next(self):
        if self.proc is None:
            return False
        raw = self.proc.stdout.read(self.frame_bytes)
        if len(raw) < self.frame_bytes:
            return False
        arr = np.frombuffer(raw, dtype=np.uint8).reshape((self.h, self.w, 3))
        self.cur_frame = self.next_frame if self.next_frame is not None else arr
        self.cur_idx = self.next_idx if self.next_frame is not None else (self.cur_idx + 1)
        self.next_frame = arr
        self.next_idx = self.cur_idx + 1
        return True

    def get_frame_at(self, src_t):
        target_idx = max(0, int(round(src_t * self.fps)))
        if self.proc is None or target_idx < self.cur_idx:
            self._open(max(0.0, src_t - 0.1))
        while self.next_idx < target_idx:
            if not self._read_next():
                break
        if self.next_frame is not None and abs(target_idx - self.next_idx) <= abs(target_idx - self.cur_idx):
            return self.next_frame
        if self.cur_frame is not None:
            return self.cur_frame
        return np.zeros((self.h, self.w, 3), dtype=np.uint8)

    def close(self):
        if self.proc is not None:
            try:
                self.proc.stdout.close()
                self.proc.terminate()
                self.proc.wait(timeout=2)
            except Exception:
                pass
            self.proc = None


# ─────────────────────────────────────────────────────────────────────────────
# UI CHROME, SCRIM & BADGE HELPERS (OBSIDIAN DARK CINEMA)
# ─────────────────────────────────────────────────────────────────────────────
def build_bottom_scrim(height_px=270):
    """Feathered transparent-to-black gradient scrim at bottom so subtitles stay readable."""
    grad = np.zeros((height_px, W, 4), dtype=np.uint8)
    alpha_curve = (np.linspace(0.0, 1.0, height_px) ** 1.6 * 225.0).astype(np.uint8)
    grad[:, :, 3] = alpha_curve[:, None]
    return grad


def build_browser_chrome(inner_w, inner_h, url_text="sinemus.app"):
    """Pre-render crisp Obsidian Dark browser header + 1px border frame."""
    bar_h = 42
    total_w = inner_w + 2
    total_h = inner_h + bar_h + 2
    img = Image.new("RGBA", (total_w, total_h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Outer container
    d.rounded_rectangle([0, 0, total_w - 1, total_h - 1], radius=14, fill=(10, 10, 10, 255), outline=(46, 46, 46, 255), width=1)
    # Top bar background
    d.rounded_rectangle([1, 1, total_w - 2, bar_h + 12], radius=13, fill=(18, 18, 18, 255))
    d.rectangle([1, bar_h - 1, total_w - 2, bar_h], fill=(36, 36, 36, 255))

    # Traffic lights (muted sleek cinema style)
    for i, col in enumerate([(239, 68, 68), (245, 158, 11), (34, 197, 94)]):
        cx = 22 + i * 20
        cy = bar_h // 2
        d.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=(*col, 210))

    # URL pill
    pill_w = 430
    px0 = (total_w - pill_w) // 2
    d.rounded_rectangle([px0, 8, px0 + pill_w, bar_h - 8], radius=6, fill=(10, 10, 10, 255), outline=(42, 42, 42, 255), width=1)
    # Blue lock dot
    d.ellipse([px0 + 12, bar_h // 2 - 3, px0 + 18, bar_h // 2 + 3], fill=(*BLUE, 255))
    f_url = load_font(FONT_MONO, 14)
    d.text((px0 + 26, 13), url_text, font=f_url, fill=(180, 180, 180, 255))

    return img, bar_h


def build_pill_badge(text, accent_border=True, dot_color=BLUE):
    """Render sleek 1px-bordered JetBrains Mono pill badge as RGBA numpy array."""
    f = load_font(FONT_MONO, 18)
    dummy = Image.new("RGBA", (10, 10))
    dd = ImageDraw.Draw(dummy)
    bb = dd.textbbox((0, 0), text, font=f)
    tw = bb[2] - bb[0]
    th = bb[3] - bb[1]
    pad_x, pad_y = 18, 11
    bw = tw + pad_x * 2 + 18
    bh = th + pad_y * 2

    img = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    border_col = (*BLUE, 220) if accent_border else (*BORDER, 255)
    d.rounded_rectangle([0, 0, bw - 1, bh - 1], radius=8, fill=(14, 14, 14, 240), outline=border_col, width=1)
    d.ellipse([pad_x, bh // 2 - 4, pad_x + 8, bh // 2 + 4], fill=(*dot_color, 255))
    d.text((pad_x + 18, pad_y - bb[1]), text, font=f, fill=(240, 240, 240, 255))
    return np.array(img)


def make_backdrop_grid():
    """Subtle Obsidian #000000 backdrop with razor-thin architectural grid & soft top spotlight."""
    img = Image.new("RGB", (W, H), BLACK)
    d = ImageDraw.Draw(img)
    # Very subtle radial blue spotlight at top-center (pure #0066FF at max 14 intensity, no purple/pink slop)
    yy, xx = np.mgrid[0:H, 0:W]
    dist = np.sqrt(((xx - W * 0.5) / 820.0) ** 2 + ((yy - H * 0.12) / 560.0) ** 2)
    glow = np.clip(1.0 - dist, 0.0, 1.0) ** 2.4
    arr = np.zeros((H, W, 3), dtype=np.float32)
    arr[:, :, 0] = glow * 2.0
    arr[:, :, 1] = glow * 10.0
    arr[:, :, 2] = glow * 26.0

    # Faint 1px architectural floor/grid lines
    for gx in range(120, W, 160):
        arr[:, gx:gx+1, :] += 5.0
    for gy in range(90, H, 160):
        arr[gy:gy+1, :, :] += 5.0

    return np.clip(arr, 0, 255).astype(np.uint8)


# ─────────────────────────────────────────────────────────────────────────────
# ACT 1 — REALITA FILMMAKER INDIE (DARK CINEMA + PROJECTOR BEAM + KINETIC TEXT)
# ─────────────────────────────────────────────────────────────────────────────
def render_act1(act_tl, only_fi=None):
    dur = act_tl["duration"]
    n_frames = int(round(dur * FPS))
    kin = KineticPhraseCache(act_tl["phrases"], font_size=70, max_width=1360, line_spacing=1.24, center_y=520)

    # Precompute projector dust particles deterministically
    rng = np.random.default_rng(42)
    num_motes = 65
    motes_x = rng.uniform(0.15 * W, 0.85 * W, num_motes)
    motes_y = rng.uniform(0.05 * H, 0.95 * H, num_motes)
    motes_vx = rng.uniform(-12.0, 12.0, num_motes)
    motes_vy = rng.uniform(-18.0, -5.0, num_motes)
    motes_sz = rng.uniform(1.2, 2.8, num_motes)
    motes_br = rng.uniform(35, 110, num_motes)

    # Precompute base volumetric cone mask (top-center projector beam)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx = np.abs(xx - W * 0.5)
    # Cone spreads with y
    cone_half_w = 40.0 + yy * 0.62
    in_cone = np.clip(1.0 - (dx / cone_half_w) ** 1.8, 0.0, 1.0)
    vert_falloff = np.exp(-yy / 760.0) * np.clip(yy / 40.0, 0.0, 1.0)
    beam_base = in_cone * vert_falloff  # 0..1

    f_tag = load_font(FONT_MONO, 16)
    indices = [only_fi] if only_fi is not None else range(n_frames)
    for fi in indices:
        t = fi / FPS
        # Beam subtly breathes then dims around "karya itu berhenti begitu saja" (8s..11s)
        dim = 1.0 - 0.55 * ease_in_out((t - 7.5) / 3.5)
        breathe = 0.88 + 0.12 * math.sin(t * 1.4)
        beam_strength = dim * breathe

        rgb = np.zeros((H, W, 3), dtype=np.float32)
        rgb[:, :, 0] = beam_base * (6.0 * beam_strength)
        rgb[:, :, 1] = beam_base * (24.0 * beam_strength)
        rgb[:, :, 2] = beam_base * (64.0 * beam_strength)
        frame = np.clip(rgb, 0, 255).astype(np.uint8)

        img = Image.fromarray(frame)
        d = ImageDraw.Draw(img)

        # Crisp cinema aspect hairline & projector top slit
        d.line([(W // 2 - 48, 2), (W // 2 + 48, 2)], fill=BLUE, width=3)
        d.rectangle([56, 44, W - 56, H - 44], outline=(24, 24, 24), width=1)
        d.text((76, 62), "SINEMUS SCREEN // CAMPUS EXPO PITCH", font=f_tag, fill=(85, 85, 85))

        # Drifting dust motes inside projector beam
        for i in range(num_motes):
            px = (motes_x[i] + motes_vx[i] * t) % W
            py = (motes_y[i] + motes_vy[i] * t) % H
            r = motes_sz[i]
            # Brighter when inside center beam
            in_b = max(0.2, 1.0 - abs(px - W * 0.5) / (40.0 + py * 0.62))
            b = int(motes_br[i] * in_b * beam_strength)
            if b > 8:
                d.ellipse([px - r, py - r, px + r, py + r], fill=(b // 2, b, min(255, int(b * 1.5))))

        out_rgb = np.array(img)
        kin.draw(out_rgb, t)

        # Fade in from black at start
        if t < 0.45:
            out_rgb = (out_rgb.astype(np.float32) * ease_in_out(t / 0.45)).astype(np.uint8)
        elif t > dur - 0.35:
            out_rgb = (out_rgb.astype(np.float32) * ease_in_out((dur - t) / 0.35)).astype(np.uint8)

        yield out_rgb


# ─────────────────────────────────────────────────────────────────────────────
# ACT 2 — JEMBATAN SOLUSI (LOGO + DUAL OBSIDIAN UI CARDS + KINETIC SUBTITLE)
# ─────────────────────────────────────────────────────────────────────────────
def render_act2(act_tl, only_fi=None):
    dur = act_tl["duration"]
    n_frames = int(round(dur * FPS))
    kin = KineticPhraseCache(act_tl["phrases"], font_size=56, max_width=1360, line_spacing=1.22, center_y=845)

    bg_base = make_backdrop_grid()
    f_logo = load_font(FONT_DISPLAY, 82)
    f_card_title = load_font(FONT_DISPLAY, 29)
    f_card_sub = load_font(FONT_MONO, 15)
    f_pill = load_font(FONT_MONO, 16)

    # Pre-render dual UI cards (RGBA) with generous width so text never clips
    card_w, card_h = 480, 148
    def make_node_card(title, sub, icon_type):
        c = Image.new("RGBA", (card_w, card_h), (0, 0, 0, 0))
        cd = ImageDraw.Draw(c)
        cd.rounded_rectangle([0, 0, card_w - 1, card_h - 1], radius=14, fill=(18, 18, 18, 250), outline=(46, 46, 46, 255), width=1)
        # Left blue accent icon square
        cd.rounded_rectangle([24, 34, 96, 106], radius=12, fill=(7, 22, 54, 255), outline=(0, 102, 255, 190), width=1)
        if icon_type == "cinema":
            # Ticket / seat grid glyph
            cd.rounded_rectangle([42, 54, 78, 86], radius=4, outline=WHITE, width=2)
            cd.line([(42, 66), (78, 66)], fill=BLUE, width=2)
            cd.ellipse([48, 72, 54, 78], fill=CYAN)
            cd.ellipse([66, 72, 72, 78], fill=CYAN)
        else:
            # Play / stream glyph
            cd.rounded_rectangle([40, 52, 80, 88], radius=5, outline=WHITE, width=2)
            cd.polygon([(55, 62), (55, 78), (69, 70)], fill=BLUE)

        cd.text((118, 44), title, font=f_card_title, fill=(*WHITE, 255))
        cd.text((118, 86), sub, font=f_card_sub, fill=(*CYAN, 255))
        return np.array(c)

    card_left = make_node_card("Nonton di Bioskop", "EVENT SCREENING • LOCK 15M", "cinema")
    card_right = make_node_card("Streaming Film Online", "VOD RENTAL 48H • SIGNED HLS", "stream")

    # Pre-render brand wordmark sprite
    def make_brand_sprite():
        bw, bh = 740, 120
        b = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b)
        p1, p2 = "Sinemus ", "Screen"
        bb1 = bd.textbbox((0, 0), p1, font=f_logo)
        bb2 = bd.textbbox((0, 0), p2, font=f_logo)
        tot = (bb1[2] - bb1[0]) + (bb2[2] - bb2[0])
        x0 = (bw - tot) // 2
        bd.text((x0, 10), p1, font=f_logo, fill=(*WHITE, 255))
        bd.text((x0 + (bb1[2] - bb1[0]) + 4, 10), p2, font=f_logo, fill=(*BLUE, 255))
        return np.array(b)

    brand_sprite = make_brand_sprite()
    scrim = build_bottom_scrim(300)

    indices = [only_fi] if only_fi is not None else range(n_frames)
    for fi in indices:
        t = fi / FPS
        frame = bg_base.copy()

        # Brand reveal from center (0.0 -> 1.0s), moves softly up as cards split (3.2 -> 4.6s)
        logo_in = ease_out_cubic(t / 0.85)
        split_p = ease_in_out((t - 3.0) / 1.35)
        logo_y = int(round(lerp(330, 170, split_p)))

        if logo_in > 0.02:
            dy = int(round((1.0 - logo_in) * 20))
            alpha_blend_rgba_onto_rgb(frame, brand_sprite, (W - brand_sprite.shape[1]) // 2, logo_y + dy, opacity=logo_in)

        # Horizontal #0066FF connector + dual cards
        if split_p > 0.05:
            img = Image.fromarray(frame)
            d = ImageDraw.Draw(img)

            # Architectural connector line between left & right cards
            card_y = 430
            lc_x = int(round(lerp(W // 2 - card_w // 2, 260, split_p)))
            rc_x = int(round(lerp(W // 2 - card_w // 2, W - 260 - card_w, split_p)))

            # Line between card inner edges
            line_x0 = lc_x + card_w
            line_x1 = rc_x
            line_y = card_y + 74
            if line_x1 > line_x0 + 10:
                d.line([(line_x0, line_y), (line_x1, line_y)], fill=BLUE, width=2)
                # Animated traveling pulse dot along connector
                pulse_u = (t * 0.85) % 1.0
                px = int(lerp(line_x0 + 8, line_x1 - 8, pulse_u))
                d.ellipse([px - 5, line_y - 5, px + 5, line_y + 5], fill=CYAN)
                # Center hub node
                d.ellipse([W // 2 - 7, line_y - 7, W // 2 + 7, line_y + 7], fill=BLACK, outline=BLUE, width=2)

            frame = np.array(img)
            c_op = ease_out_cubic((split_p - 0.05) / 0.75)
            alpha_blend_rgba_onto_rgb(frame, card_left, lc_x, card_y, opacity=c_op)
            alpha_blend_rgba_onto_rgb(frame, card_right, rc_x, card_y, opacity=c_op)

        # Subtle bottom scrim + kinetic subtitle
        alpha_blend_rgba_onto_rgb(frame, scrim, 0, H - scrim.shape[0], opacity=0.9)
        kin.draw(frame, t)

        # Smooth act fade in/out
        if t < 0.35:
            frame = (frame.astype(np.float32) * ease_in_out(t / 0.35)).astype(np.uint8)
        elif t > dur - 0.30:
            frame = (frame.astype(np.float32) * ease_in_out((dur - t) / 0.30)).astype(np.uint8)

        yield frame


# ─────────────────────────────────────────────────────────────────────────────
# ACT 3 SHARED SHOWCASE COMPOSITOR (BROWSER CHROME + 3D TILT + ZOOM/PAN + BADGES)
# ─────────────────────────────────────────────────────────────────────────────
def zoom_crop_resize(src_rgb, out_w, out_h, zoom, cx, cy):
    """Crop src_rgb around normalized (cx, cy) by zoom factor and resize cleanly."""
    sh, sw = src_rgb.shape[:2]
    crop_w = max(64, int(round(sw / zoom)))
    crop_h = max(36, int(round(sh / zoom)))
    x0 = int(round(cx * sw - crop_w * 0.5))
    y0 = int(round(cy * sh - crop_h * 0.5))
    x0 = max(0, min(sw - crop_w, x0))
    y0 = max(0, min(sh - crop_h, y0))
    cropped = src_rgb[y0:y0+crop_h, x0:x0+crop_w]
    return Image.fromarray(cropped).resize((out_w, out_h), Image.Resampling.BILINEAR)


def render_browser_showcase_act(act_tl, segments_fn, section_label, callout_text, callout_start_s, url_text, zoom_out_end=False, only_fi=None):
    """
    Generic high-precision 3D-tilted browser showcase renderer for Act 3A, 3B, 3C, 3D.
    segments_fn(t) -> (frame_rgb, zoom, cx, cy, yaw_deg, pitch_deg, browser_scale)
    """
    dur = act_tl["duration"]
    n_frames = int(round(dur * FPS))
    kin = KineticPhraseCache(act_tl["phrases"], font_size=46, max_width=1440, line_spacing=1.20, center_y=945)

    bg_base = make_backdrop_grid()
    scrim = build_bottom_scrim(260)
    top_label_badge = build_pill_badge(section_label, accent_border=False, dot_color=CYAN)
    callout_badge = build_pill_badge(callout_text, accent_border=True, dot_color=BLUE)

    inner_w, inner_h = 1320, 742  # exact 16:9 viewport inside browser chrome
    chrome_pil, bar_h = build_browser_chrome(inner_w, inner_h, url_text=url_text)

    indices = [only_fi] if only_fi is not None else range(n_frames)
    for fi in indices:
        t = fi / FPS
        frame = bg_base.copy()

        src_rgb, zoom, cx, cy, yaw_deg, pitch_deg, b_scale = segments_fn(t, dur)

        # Render zoomed UI into browser viewport
        view_pil = zoom_crop_resize(src_rgb, inner_w, inner_h, zoom, cx, cy)
        comp_pil = chrome_pil.copy()
        comp_pil.paste(view_pil, (1, bar_h + 1))

        # Apply optional container scale (e.g. zoom-out at end of Act 3D)
        if abs(b_scale - 1.0) > 0.005:
            nw = max(64, int(round(comp_pil.width * b_scale)))
            nh = max(36, int(round(comp_pil.height * b_scale)))
            comp_pil = comp_pil.resize((nw, nh), Image.Resampling.BILINEAR)

        # Apply subtle 3D perspective tilt
        tilted_pil, tw, th = apply_3d_tilt_pil(comp_pil, yaw_deg=yaw_deg, pitch_deg=pitch_deg)
        tilted_arr = np.array(tilted_pil)

        bx = (W - tw) // 2
        by = int(round(490 - th * 0.5))  # balanced breathing room below top pills & above subtitle

        # Subtle flat calibrated drop shadow (no neon glow!)
        alpha_blend_rgba_onto_rgb(frame, tilted_arr, bx, by, opacity=1.0)

        # Top-left section pill
        top_in = ease_out_cubic(t / 0.35)
        alpha_blend_rgba_onto_rgb(frame, top_label_badge, 48, 36, opacity=top_in)

        # Top-right callout badge at key moment
        if t >= callout_start_s:
            cb_p = ease_out_cubic((t - callout_start_s) / 0.35)
            cb_dx = int(round((1.0 - cb_p) * 24))
            alpha_blend_rgba_onto_rgb(frame, callout_badge, W - callout_badge.shape[1] - 48 + cb_dx, 36, opacity=cb_p)

        # Feathered gradient scrim + word-by-word kinetic subtitle
        alpha_blend_rgba_onto_rgb(frame, scrim, 0, H - scrim.shape[0], opacity=0.95)
        kin.draw(frame, t)

        # Smooth entry/exit cross-fade (200ms)
        if t < 0.22:
            frame = (frame.astype(np.float32) * ease_in_out(t / 0.22)).astype(np.uint8)
        elif zoom_out_end and t > dur - 0.55:
            frame = (frame.astype(np.float32) * ease_in_out((dur - t) / 0.55)).astype(np.uint8)
        elif not zoom_out_end and t > dur - 0.22:
            frame = (frame.astype(np.float32) * ease_in_out((dur - t) / 0.22)).astype(np.uint8)

        yield frame


def render_act3a(act_tl, only_fi=None):
    r01 = AssetClipReader(ASSET_01, 1920, 1080)
    r02 = AssetClipReader(ASSET_02, 1920, 1080)
    try:
        def seg_fn(t, dur):
            split = 5.4
            if t < split:
                # 01-event-browse: 0->4.4s (grid) then 6.2->9.8s (detail+seatmap), skipping 4.5-6.1s spinner
                if t < 2.7:
                    src_t = lerp(0.0, 4.3, t / 2.7)
                    zoom = lerp(1.0, 1.08, t / 2.7)
                    cx, cy = 0.50, 0.48
                else:
                    u = (t - 2.7) / (split - 2.7)
                    src_t = lerp(6.2, 9.8, u)
                    zoom = lerp(1.08, 1.24, ease_in_out(u))
                    cx = lerp(0.50, 0.58, ease_in_out(u))
                    cy = lerp(0.48, 0.54, ease_in_out(u))
                frame = r01.get_frame_at(src_t)
                # Blend cleanly into r02 at end of split
                if t > split - 0.25:
                    alpha = ease_in_out((t - (split - 0.25)) / 0.25)
                    f2 = r02.get_frame_at(0.0)
                    frame = (frame.astype(np.float32) * (1.0 - alpha) + f2.astype(np.float32) * alpha).astype(np.uint8)
                yaw = lerp(3.2, 1.8, t / split)
                return frame, zoom, cx, cy, yaw, 1.4, 1.0
            else:
                # 02-seat-checkout-qr: 0.0 -> 6.3s (select C4, C6 -> Konfirmasi Tiket 14:58 timer)
                u = (t - split) / (dur - split)
                src_t = lerp(0.0, 6.2, u)
                frame = r02.get_frame_at(src_t)
                if u < 0.62:
                    # Focus tightly on seat map C4/C6
                    k = ease_in_out(u / 0.62)
                    zoom = lerp(1.24, 1.60, k)
                    cx = lerp(0.58, 0.61, k)
                    cy = lerp(0.54, 0.49, k)
                    yaw = lerp(1.8, 0.4, k)
                else:
                    # Modal opens -> pan cleanly to center & top timer 14:58
                    k = ease_in_out((u - 0.62) / 0.38)
                    zoom = lerp(1.60, 1.56, k)
                    cx = lerp(0.61, 0.50, k)
                    cy = lerp(0.49, 0.43, k)
                    yaw = lerp(0.4, 0.0, k)
                return frame, zoom, cx, cy, yaw, 0.8, 1.0

        yield from render_browser_showcase_act(
            act_tl, seg_fn,
            section_label="01 // JADWAL & PILIH KURSI",
            callout_text="KUNCI KURSI OTOMATIS • 15:00",
            callout_start_s=7.4,
            url_text="sinemus.app/events/sajadah-di-ujung-senja",
            only_fi=only_fi,
        )
    finally:
        r01.close()
        r02.close()


def render_act3b(act_tl, only_fi=None):
    r02 = AssetClipReader(ASSET_02, 1920, 1080)
    try:
        def seg_fn(t, dur):
            split = 4.2
            if t < split:
                # Promo code + Bayar Sekarang + Midtrans Snap + Selamat Menonton
                u = t / split
                src_t = lerp(6.3, 11.4, u)
                frame = r02.get_frame_at(src_t)
                zoom = lerp(1.48, 1.42, ease_in_out(u))
                cx, cy = 0.50, 0.50
                yaw = lerp(-2.4, -1.0, ease_in_out(u))
                if t > split - 0.22:
                    a = ease_in_out((t - (split - 0.22)) / 0.22)
                    f2 = r02.get_frame_at(13.2)
                    frame = (frame.astype(np.float32) * (1.0 - a) + f2.astype(np.float32) * a).astype(np.uint8)
                return frame, zoom, cx, cy, yaw, 1.0, 1.0
            else:
                # Tickets & Films -> Tampilkan QR -> E-Ticket QR modal
                u = (t - split) / (dur - split)
                src_t = lerp(13.2, 18.3, u)
                frame = r02.get_frame_at(src_t)
                k = ease_in_out(min(1.0, u / 0.75))
                zoom = lerp(1.18, 1.72, k)
                cx = 0.50
                cy = lerp(0.46, 0.53, k)
                yaw = lerp(-1.0, 0.0, k)
                return frame, zoom, cx, cy, yaw, 0.5, 1.0

        yield from render_browser_showcase_act(
            act_tl, seg_fn,
            section_label="02 // CHECKOUT & E-TICKET QR",
            callout_text="MIDTRANS INSTAN • TIKET QR DIGITAL",
            callout_start_s=2.2,
            url_text="sinemus.app/tickets",
            only_fi=only_fi,
        )
    finally:
        r02.close()


def render_act3c(act_tl, only_fi=None):
    r03 = AssetClipReader(ASSET_03, 1920, 1080)
    try:
        def seg_fn(t, dur):
            # 03-venue-scanner is 5.08s: 0->1.7s QR enters viewfinder, 1.7->5.08s CHECK-IN BERHASIL + 48/60
            u = t / dur
            if u < 0.34:
                k = u / 0.34
                src_t = lerp(0.0, 1.7, k)
                zoom = lerp(1.04, 1.40, ease_in_out(k))
                cx = lerp(0.50, 0.55, ease_in_out(k))
                cy = lerp(0.50, 0.54, ease_in_out(k))
                yaw = lerp(2.8, 1.0, ease_in_out(k))
            else:
                k = (u - 0.34) / 0.66
                src_t = lerp(1.7, 5.02, k)
                zoom = lerp(1.40, 1.74, ease_in_out(min(1.0, k * 1.25)))
                cx = 0.55
                cy = lerp(0.54, 0.45, ease_in_out(min(1.0, k * 1.25)))
                yaw = lerp(1.0, 0.0, ease_in_out(min(1.0, k * 1.2)))
            frame = r03.get_frame_at(src_t)
            return frame, zoom, cx, cy, yaw, 0.8, 1.0

        yield from render_browser_showcase_act(
            act_tl, seg_fn,
            section_label="03 // VENUE QR SCANNER",
            callout_text="CHECK-IN BERHASIL • 48/60 TERVERIFIKASI",
            callout_start_s=4.8,
            url_text="sinemus.app/admin/scanner",
            only_fi=only_fi,
        )
    finally:
        r03.close()


def render_act3d(act_tl, only_fi=None):
    r04 = AssetClipReader(ASSET_04, 1920, 1080)
    try:
        def seg_fn(t, dur):
            if t < 3.4:
                u = t / 3.4
                src_t = lerp(0.0, 4.3, u)
                zoom = lerp(1.0, 1.14, ease_in_out(u))
                cx, cy = 0.50, 0.50
                yaw = lerp(-2.8, -1.8, ease_in_out(u))
                b_scale = 1.0
            elif t < 6.8:
                u = (t - 3.4) / 3.4
                src_t = lerp(4.3, 7.6, u)
                zoom = lerp(1.14, 1.48, ease_in_out(u))
                cx, cy = 0.50, 0.48
                yaw = lerp(-1.8, -0.6, ease_in_out(u))
                b_scale = 1.0
            else:
                u = (t - 6.8) / (dur - 6.8)
                src_t = lerp(8.3, 15.45, u)
                k = ease_in_out(min(1.0, u * 2.2))
                zoom = lerp(1.48, 1.00, k)
                cx = lerp(0.50, 0.50, k)
                cy = lerp(0.48, 0.50, k)
                yaw = lerp(-0.6, 0.0, k)
                # Subtle zoom-out at very end into Act 4
                b_scale = lerp(1.0, 0.86, ease_in_out((t - (dur - 0.70)) / 0.70)) if t > dur - 0.70 else 1.0

            frame = r04.get_frame_at(src_t)
            return frame, zoom, cx, cy, yaw, 0.8, b_scale

        yield from render_browser_showcase_act(
            act_tl, seg_fn,
            section_label="04 // SEWA & STREAMING 48 JAM",
            callout_text="SISA SEWA 47:59 • PROTEKSI ANTI-BAJAK",
            callout_start_s=6.8,
            url_text="sinemus.app/watch/laut-bercerita",
            zoom_out_end=True,
            only_fi=only_fi,
        )
    finally:
        r04.close()


# ─────────────────────────────────────────────────────────────────────────────
# ACT 4 — CLOSING VISION & ENGINEERING STAMP
# ─────────────────────────────────────────────────────────────────────────────
def render_act4(act_tl, only_fi=None):
    dur = act_tl["duration"]
    n_frames = int(round(dur * FPS))
    kin = KineticPhraseCache(act_tl["phrases"], font_size=52, max_width=1360, line_spacing=1.24, center_y=845)

    f_logo = load_font(FONT_DISPLAY, 92)
    f_tag = load_font(FONT_BODY, 28)
    f_tech = load_font(FONT_MONO, 20)
    top_expo = build_pill_badge("CAMPUS SOFTWARE EXPO EDITION", accent_border=True, dot_color=BLUE)

    # Pre-render static logo + engineering stamp sprite
    cw, ch = 1500, 480
    logo_comp = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    ld = ImageDraw.Draw(logo_comp)

    p1, p2 = "Sinemus ", "Screen"
    bb1 = ld.textbbox((0, 0), p1, font=f_logo)
    bb2 = ld.textbbox((0, 0), p2, font=f_logo)
    tot = (bb1[2] - bb1[0]) + (bb2[2] - bb1[0])
    tot = (bb1[2] - bb1[0]) + (bb2[2] - bb2[0])
    x0 = (cw - tot) // 2
    ld.text((x0, 90), p1, font=f_logo, fill=(*WHITE, 255))
    ld.text((x0 + (bb1[2] - bb1[0]) + 4, 90), p2, font=f_logo, fill=(*BLUE, 255))

    tag_txt = "Direct Cinema Management & Protected VoD Platform"
    bb_t = ld.textbbox((0, 0), tag_txt, font=f_tag)
    ld.text(((cw - (bb_t[2] - bb_t[0])) // 2, 212), tag_txt, font=f_tag, fill=(175, 175, 175, 255))

    tech_txt = "Laravel 11  •  React 19  •  TypeScript  •  Anti-Bentrok Kursi  •  Streaming Terproteksi"
    bb_m = ld.textbbox((0, 0), tech_txt, font=f_tech)
    mw = bb_m[2] - bb_m[0]
    mh = bb_m[3] - bb_m[1]
    mx0 = (cw - mw) // 2
    my0 = 290
    ld.rounded_rectangle([mx0 - 24, my0 - 12, mx0 + mw + 24, my0 + mh + 16], radius=8,
                         fill=(14, 14, 14, 240), outline=(46, 46, 46, 255), width=1)
    ld.text((mx0, my0 - bb_m[1]), tech_txt, font=f_tech, fill=(210, 210, 210, 255))

    logo_arr = np.array(logo_comp)

    indices = [only_fi] if only_fi is not None else range(n_frames)
    for fi in indices:
        t = fi / FPS
        frame = np.zeros((H, W, 3), dtype=np.uint8)

        # Subtle top spotlight & horizontal blue rule expanding from center
        p_in = ease_out_cubic(t / 0.90)
        img = Image.fromarray(frame)
        d = ImageDraw.Draw(img)
        rule_w = int(round(p_in * 420))
        if rule_w > 4:
            d.line([(W // 2 - rule_w // 2, 165), (W // 2 + rule_w // 2, 165)], fill=BLUE, width=2)
        frame = np.array(img)

        # Zoom-out settle of brand lockup
        dy = int(round((1.0 - p_in) * 18))
        alpha_blend_rgba_onto_rgb(frame, logo_arr, (W - cw) // 2, 130 + dy, opacity=p_in)

        # Top-right expo badge
        if t > 0.4:
            bp = ease_out_cubic((t - 0.4) / 0.5)
            alpha_blend_rgba_onto_rgb(frame, top_expo, W - top_expo.shape[1] - 48, 36, opacity=bp)

        kin.draw(frame, t)

        # Smooth fade out at very end
        if t > dur - 1.2:
            fade = ease_in_out((dur - t) / 1.2)
            frame = (frame.astype(np.float32) * fade).astype(np.uint8)

        yield frame


# ─────────────────────────────────────────────────────────────────────────────
# MAIN: PREVIEW KEYFRAMES OR FULL 1080p60 FFMPEG PIPE ENCODE
# ─────────────────────────────────────────────────────────────────────────────
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true", help="Render 1 sample PNG per act into scratch/preview_v2 for fast visual QA")
    args = parser.parse_args()

    with open(TIMELINE_JSON, "r", encoding="utf-8") as f:
        tl = json.load(f)
    acts_by_id = {a["act_id"]: a for a in tl["acts"]}

    renderers = [
        ("act1",  render_act1),
        ("act2",  render_act2),
        ("act3a", render_act3a),
        ("act3b", render_act3b),
        ("act3c", render_act3c),
        ("act3d", render_act3d),
        ("act4",  render_act4),
    ]

    if args.preview:
        prev_dir = r"C:/Users/Lenovo/.gemini/antigravity/brain/e69ef853-cb94-45dc-85b7-5ea811bd4a34/scratch/preview_v2"
        os.makedirs(prev_dir, exist_ok=True)
        # Sample target timestamps inside each act
        sample_ts = {
            "act1": [9.2],
            "act2": [5.8],
            "act3a": [9.2],
            "act3b": [6.5],
            "act3c": [7.5],
            "act3d": [10.0],
            "act4": [6.5],
        }
        for aid, fn in renderers:
            act_tl = acts_by_id[aid]
            target_fi = int(round(sample_ts[aid][0] * FPS))
            for frm in fn(act_tl, only_fi=target_fi):
                out_p = os.path.join(prev_dir, f"{aid}.png")
                Image.fromarray(frm).save(out_p)
                print(f"Saved preview {out_p}")
        return

    print("=" * 64)
    print("Sinemus Screen v2 — 1920x1080 @ 60fps Direct FFmpeg Render")
    print(f"Total target duration: {tl['total_duration']:.2f}s")
    print("=" * 64)

    cmd = [
        FFMPEG, "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
        "-i", "-",
        "-i", AUDIO_MASTER,
        "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
        "-shortest",
        "-movflags", "+faststart",
        OUTPUT
    ]
    enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    total_written = 0
    try:
        for aid, fn in renderers:
            act_tl = acts_by_id[aid]
            print(f"Rendering {aid} ({act_tl['duration']:.2f}s)...", flush=True)
            cnt = 0
            for frm in fn(act_tl):
                enc.stdin.write(frm.tobytes())
                cnt += 1
                total_written += 1
            print(f"  -> {aid} done ({cnt} frames, total={total_written})", flush=True)
    finally:
        enc.stdin.close()
        ret = enc.wait()
        if ret != 0:
            raise RuntimeError(f"FFmpeg encode failed with code {ret}")

    mb = os.path.getsize(OUTPUT) / (1024 * 1024)
    print(f"\nRender complete: {OUTPUT} ({mb:.2f} MB, {total_written/FPS:.2f}s)")


if __name__ == "__main__":
    main()
