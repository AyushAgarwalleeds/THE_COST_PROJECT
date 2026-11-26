"""Generate the COST application mark with the PWA maskable safe zone."""
from pathlib import Path
from PIL import Image, ImageDraw
dest = Path("public/icons")
dest.mkdir(exist_ok=True)
for size in (192, 512):
    image = Image.new("RGB", (size, size), "#d4ed99")
    draw = ImageDraw.Draw(image)
    for y, width in ((27, 34), (41, 25), (55, 34)):
        points = [(32,y+8),(32+width,y+8-width*.38),(32+width,y+17-width*.38),(32,y+17)]
        draw.polygon([(round(x*size/96),round(v*size/96)) for x,v in points], fill="#234737")
    image.save(dest / f"icon-{size}.png")

