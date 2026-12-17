#!/usr/bin/env python3
"""SealedBill pitch: plain-language slides, masalah -> solusi -> bukti."""
import subprocess, os
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
BG_TOP, BG_BOT = (10, 14, 32), (16, 24, 54)
ACCENT = (45, 212, 191)      # teal
WHITE, MUTED = (255, 255, 255), (178, 190, 219)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
HERE = os.path.dirname(os.path.abspath(__file__))

SLIDES = [
    ("SealedBill", ["Private invoices.", "You choose who sees the amount."],
     "BNB Privacy Hackathon · AnomaPay track"),
    ("The problem", ["Freelancers and SMEs send invoices.",
                     "Anyone who sees the link sees the price."],
     "Your income should not be public."),
    ("The fix", ["The public link shows only the invoice ID,",
                 "its status, and a fingerprint of the invoice.",
                 "The amount stays hidden."],
     "Fingerprint = a code that proves the invoice, without showing it."),
    ("Private payment address", ["The client pays to a private address",
                                 "made by the AnomaPay SDK.",
                                 "Demo payment is clearly labelled."],
     "Shielded transfer connects when Heliax credentials arrive."),
    ("You choose who sees proof", ["Your accountant gets a one-time code.",
                                   "They see amount, date, paid status.",
                                   "Nothing else."],
     "Selective disclosure, in plain words."),
    ("Tested 8/8", ["Public cannot see the amount.",
                    "Wrong code is rejected. Code works once.",
                    "Fingerprint verified."],
     "sealedbill.vercel.app"),
]

def bg():
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(
            int(BG_TOP[i] + (BG_BOT[i] - BG_TOP[i]) * t) for i in range(3)))
    return img

for i, (title, lines, foot) in enumerate(SLIDES):
    img = bg(); d = ImageDraw.Draw(img)
    d.rounded_rectangle([64, 150, 76, 570], radius=6, fill=ACCENT)
    d.text((110, 168), title, font=ImageFont.truetype(BOLD, 58), fill=WHITE)
    y = 268
    for ln in lines:
        d.text((110, y), ln, font=ImageFont.truetype(REG, 37), fill=WHITE); y += 56
    d.text((110, 592), foot, font=ImageFont.truetype(REG, 26), fill=MUTED)
    d.text((1150, 640), f"{i+1}/6", font=ImageFont.truetype(REG, 24), fill=MUTED)
    img.save(f"{HERE}/slide{i}.png")
    with open(f"{HERE}/s{i}.txt", "w") as f:
        f.write(title + "\n" + "\n".join(lines) + "\n" + foot)

with open(f"{HERE}/slides.txt", "w") as f:
    f.write("\n\n".join(t + "\n" + "\n".join(l) + "\n" + ft for t, l, ft in SLIDES) + "\n")

# 6 slides x 5s, 0.6s crossfade -> 27s
inputs, filt = [], []
for i in range(6):
    inputs += ["-loop", "1", "-t", "5", "-i", f"{HERE}/slide{i}.png"]
prev, offset = "0:v", 4.4
for i in range(1, 6):
    out = f"v{i}" if i < 5 else "vout"
    filt.append(f"[{prev}][{i}:v]xfade=transition=fadeblack:duration=0.6:offset={offset:.1f}[{out}]")
    prev, offset = out, offset + 4.4
cmd = ["ffmpeg", "-y", "-v", "error", *inputs,
       "-filter_complex", ";".join(filt), "-map", "[vout]",
       "-r", "25", "-c:v", "libx264", "-pix_fmt", "yuv420p",
       "-movflags", "+faststart", f"{HERE}/sealedbill-pitch.mp4"]
subprocess.run(cmd, check=True)
print("done", os.path.getsize(f"{HERE}/sealedbill-pitch.mp4"))
