#!/usr/bin/env python3
"""
Fetch and stitch real Web Mercator map tiles (Esri World Imagery satellite,
CartoDB Dark, or CartoDB Voyager) into crisp local high-res images alongside
exact pixel coordinates for geographic markers and real-distance radii.
"""
import argparse
import json
import math
import os
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from PIL import Image


TILE_PROVIDERS = {
    "satellite": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    "esri_dark": "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    "esri_dark_labels": "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
    "esri_street": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    "esri_topo": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
}


def latlon_to_tile_xy(lat: float, lon: float, z: int):
    n = 2.0 ** z
    x = (lon + 180.0) / 360.0 * n
    lat_rad = math.radians(lat)
    y = (1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n
    return x, y


def download_tile(url: str):
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (compatible; Mar2BMapTileFetcher/1.0)"},
    )
    with urllib.request.urlopen(req, timeout=12) as resp:
        return Image.open(BytesIO(resp.read())).convert("RGB")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--style", choices=list(TILE_PROVIDERS.keys()), default="satellite")
    parser.add_argument("--zoom", type=int, default=11)
    parser.add_argument("--min-lon", type=float, required=True)
    parser.add_argument("--min-lat", type=float, required=True)
    parser.add_argument("--max-lon", type=float, required=True)
    parser.add_argument("--max-lat", type=float, required=True)
    parser.add_argument("--markers", default="[]", help="JSON array of {name, lat, lon, major}")
    parser.add_argument("--markers-file", default=None, help="Path to JSON file containing markers array")
    parser.add_argument("--out-image", required=True)
    parser.add_argument("--out-meta", required=True)
    args = parser.parse_args()

    if args.markers_file:
        with open(args.markers_file, "r", encoding="utf-8-sig") as mf:
            markers = json.load(mf)
    else:
        markers = json.loads(args.markers)

    z = args.zoom
    tx_min, ty_max = latlon_to_tile_xy(args.min_lat, args.min_lon, z)
    tx_max, ty_min = latlon_to_tile_xy(args.max_lat, args.max_lon, z)

    x0, x1 = math.floor(tx_min), math.floor(tx_max)
    y0, y1 = math.floor(ty_min), math.floor(ty_max)
    cols = x1 - x0 + 1
    rows = y1 - y0 + 1
    print(f"Stitching {cols}x{rows} = {cols*rows} tiles at z={z} ({args.style})...")

    tmpl = TILE_PROVIDERS[args.style]
    tasks = [(ix, iy, tmpl.format(z=z, x=ix, y=iy)) for iy in range(y0, y1 + 1) for ix in range(x0, x1 + 1)]

    canvas = Image.new("RGB", (cols * 256, rows * 256))
    with ThreadPoolExecutor(max_workers=12) as ex:
        for (ix, iy, _), tile_img in zip(tasks, ex.map(lambda t: download_tile(t[2]), tasks)):
            canvas.paste(tile_img, ((ix - x0) * 256, (iy - y0) * 256))

    os.makedirs(os.path.dirname(os.path.abspath(args.out_image)), exist_ok=True)
    if args.out_image.lower().endswith(".jpg") or args.out_image.lower().endswith(".jpeg"):
        canvas.save(args.out_image, quality=92)
    else:
        canvas.save(args.out_image)

    projected = []
    for m in markers:
        mx, my = latlon_to_tile_xy(m["lat"], m["lon"], z)
        px = (mx - x0) * 256.0
        py = (my - y0) * 256.0
        projected.append({**m, "x": round(px, 2), "y": round(py, 2)})

    center_lat = 0.5 * (args.min_lat + args.max_lat)
    meters_per_px = 40075016.686 * math.cos(math.radians(center_lat)) / (256.0 * (2 ** z))

    meta = {
        "style": args.style,
        "zoom": z,
        "width": cols * 256,
        "height": rows * 256,
        "metersPerPixel": round(meters_per_px, 4),
        "pxPer10Km": round(10000.0 / meters_per_px, 2),
        "markers": projected,
    }
    with open(args.out_meta, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print(f"Saved {args.out_image} ({canvas.width}x{canvas.height}), meters/px={meters_per_px:.2f}")


if __name__ == "__main__":
    main()
