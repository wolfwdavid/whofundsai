# Turns the 1896 colour plate into a white stippled engraving on transparency.
import sys
from PIL import Image, ImageOps, ImageFilter, ImageEnhance
src, out, width = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert("L")
im = ImageOps.autocontrast(im, cutoff=1)
ink = ImageOps.invert(im)                                   # octopus bright, paper dark
ink = ink.point(lambda v: 0 if v < 26 else v)               # drop paper tone and scanner noise
ink = ImageEnhance.Contrast(ink).enhance(1.35)
ink = ink.filter(ImageFilter.UnsharpMask(radius=3, percent=160, threshold=2))
h = round(ink.height * width / ink.width)
ink = ink.resize((width, h), Image.LANCZOS)
ink = ink.point(lambda v: min(255, int(255 * (v / 255) ** 0.8)))  # lift the mid-tones so the body reads
bits = ink.convert("1", dither=Image.FLOYDSTEINBERG)        # stipple
rgba = Image.new("RGBA", bits.size, (236, 232, 222, 0))
rgba.putalpha(bits.convert("L"))
rgba.save(out, optimize=True)
print(out, rgba.size)
