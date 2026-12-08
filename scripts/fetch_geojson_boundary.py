#!/usr/bin/env python3
"""
Fetch administrative boundary polygons (GeoJSON local or OSM Overpass API),
project them onto the exact Web Mercator tile coordinate space used by
fetch_map_tiles.py, and export SVG path data + pixel metadata for Remotion.
"""
import argparse
import json
import math
import os
import urllib.parse
import urllib.request


def latlon_to_tile_xy(lat: float, lon: float, z: int):
    n = 2.0 ** z
    x = (lon + 180.0) / 360.0 * n
    lat_rad = math.radians(lat)
    y = (1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n
    return x, y


def point_line_distance(pt, start, end):
    if start == end:
        return math.hypot(pt[0] - start[0], pt[1] - start[1])
    dx = end[0] - start[0]
    dy = end[1] - start[1]
    t = ((pt[0] - start[0]) * dx + (pt[1] - start[1]) * dy) / (dx * dx + dy * dy)
    t = max(0.0, min(1.0, t))
    proj_x = start[0] + t * dx
    proj_y = start[1] + t * dy
    return math.hypot(pt[0] - proj_x, pt[1] - proj_y)


def douglas_peucker(points, epsilon: float):
    if epsilon <= 0 or len(points) < 3:
        return points
    max_dist = 0.0
    index = 0
    for i in range(1, len(points) - 1):
        d = point_line_distance(points[i], points[0], points[-1])
        if d > max_dist:
            index = i
            max_dist = d
    if max_dist > epsilon:
        left = douglas_peucker(points[: index + 1], epsilon)
        right = douglas_peucker(points[index:], epsilon)
        return left[:-1] + right
    return [points[0], points[-1]]


def project_ring(ring_lonlat, zoom: int, origin_x: int, origin_y: int, simplify: float):
    pts = []
    for lon, lat in ring_lonlat:
        tx, ty = latlon_to_tile_xy(lat, lon, zoom)
        px = (tx - origin_x) * 256.0
        py = (ty - origin_y) * 256.0
        pts.append((px, py))
    if simplify > 0 and len(pts) > 3:
        pts = douglas_peucker(pts, simplify)
    return pts


def extract_rings_from_geojson(data):
    rings = []
    if data.get("type") == "FeatureCollection":
        features = data.get("features", [])
    elif data.get("type") == "Feature":
        features = [data]
    else:
        features = [{"geometry": data}]

    for feat in features:
        geom = feat.get("geometry") or {}
        gtype = geom.get("type")
        coords = geom.get("coordinates") or []
        if gtype == "Polygon" and coords:
            rings.append(coords[0])
        elif gtype == "MultiPolygon":
            for poly in coords:
                if poly:
                    rings.append(poly[0])
    return rings


def fetch_nominatim_rings(name: str):
    q = urllib.parse.quote(f"{name}, Vietnam")
    url = f"https://nominatim.openstreetmap.org/search?q={q}&format=geojson&polygon_geojson=1&limit=1"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mar2BBoundaryFetcher/1.0 (contact@mar2b.vn)",
            "Accept": "application/geo+json, application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    rings = extract_rings_from_geojson(data)
    if not rings:
        raise RuntimeError(f'No Nominatim polygon found for "{name}"')
    return rings


def fetch_overpass_rings(name: str, admin_level: int):
    try:
        return fetch_nominatim_rings(name)
    except Exception:
        pass
    query = (
        f'[out:json][timeout:25];'
        f'relation["boundary"="administrative"]["name"="{name}"]["admin_level"="{admin_level}"];'
        f'out geom;'
    )
    url = "https://overpass-api.de/api/interpreter"
    body = urllib.parse.urlencode({"data": query}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "User-Agent": "Mar2BBoundaryFetcher/1.0 (contact@mar2b.vn)",
            "Accept": "*/*",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        payload = json.loads(resp.read().decode("utf-8"))

    elements = payload.get("elements", [])
    if not elements:
        raise RuntimeError(
            f'No OSM administrative relation found for name="{name}", admin_level={admin_level}'
        )

    rel = elements[0]
    outer_ways = [
        [(pt["lon"], pt["lat"]) for pt in m.get("geometry", [])]
        for m in rel.get("members", [])
        if m.get("type") == "way" and m.get("role", "outer") == "outer" and m.get("geometry")
    ]
    if not outer_ways:
        raise RuntimeError("Relation found but contains no outer way geometry.")

    # Stitch contiguous way segments into closed rings
    rings = []
    remaining = [list(w) for w in outer_ways if len(w) >= 2]
    while remaining:
        current = remaining.pop(0)
        changed = True
        while changed:
            changed = False
            for i, seg in enumerate(remaining):
                if current[-1] == seg[0]:
                    current.extend(seg[1:])
                    remaining.pop(i)
                    changed = True
                    break
                elif current[-1] == seg[-1]:
                    current.extend(reversed(seg[:-1]))
                    remaining.pop(i)
                    changed = True
                    break
                elif current[0] == seg[-1]:
                    current = seg[:-1] + current
                    remaining.pop(i)
                    changed = True
                    break
                elif current[0] == seg[0]:
                    current = list(reversed(seg[1:])) + current
                    remaining.pop(i)
                    changed = True
                    break
        rings.append(current)
    return rings


def ring_area_shoelace(pts):
    if len(pts) < 3:
        return 0.0
    area = 0.0
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        area += x1 * y2 - x2 * y1
    return abs(area) * 0.5


def main():
    parser = argparse.ArgumentParser(
        description="Project administrative GeoJSON/OSM boundaries into Remotion SVG paths."
    )
    parser.add_argument("--name", required=True, help="Administrative unit name")
    parser.add_argument("--admin-level", type=int, default=4, help="OSM admin_level (4=province, 6=district, 8=ward)")
    parser.add_argument("--geojson-file", default=None, help="Optional local GeoJSON file")
    parser.add_argument("--zoom", type=int, required=True, help="Web Mercator zoom matching fetch_map_tiles.py")
    parser.add_argument("--tile-origin-x", type=int, required=True, help="x0 tile origin from fetch_map_tiles.py")
    parser.add_argument("--tile-origin-y", type=int, required=True, help="y0 tile origin from fetch_map_tiles.py")
    parser.add_argument("--out-json", required=True, help="Output JSON path")
    parser.add_argument("--simplify", type=float, default=0.0, help="Douglas-Peucker tolerance in pixels")
    args = parser.parse_args()

    if args.geojson_file:
        with open(args.geojson_file, "r", encoding="utf-8-sig") as f:
            raw = json.load(f)
        rings_lonlat = extract_rings_from_geojson(raw)
    else:
        rings_lonlat = fetch_overpass_rings(args.name, args.admin_level)

    if not rings_lonlat:
        raise RuntimeError("No polygon rings extracted.")

    projected_rings = [
        project_ring(r, args.zoom, args.tile_origin_x, args.tile_origin_y, args.simplify)
        for r in rings_lonlat
    ]
    projected_rings = [r for r in projected_rings if len(r) >= 3]

    path_parts = []
    all_pts = []
    total_area = 0.0
    for pts in projected_rings:
        cmds = [f"M {pts[0][0]:.2f} {pts[0][1]:.2f}"]
        cmds.extend(f"L {x:.2f} {y:.2f}" for x, y in pts[1:])
        cmds.append("Z")
        path_parts.append(" ".join(cmds))
        all_pts.extend(pts)
        total_area += ring_area_shoelace(pts)

    xs = [p[0] for p in all_pts]
    ys = [p[1] for p in all_pts]
    centroid_x = sum(xs) / len(xs)
    centroid_y = sum(ys) / len(ys)

    out_data = {
        "name": args.name,
        "adminLevel": args.admin_level,
        "zoom": args.zoom,
        "svgPathD": " ".join(path_parts),
        "centroid": {"x": round(centroid_x, 2), "y": round(centroid_y, 2)},
        "bbox": {
            "minX": round(min(xs), 2),
            "minY": round(min(ys), 2),
            "maxX": round(max(xs), 2),
            "maxY": round(max(ys), 2),
        },
        "areaPixels": round(total_area, 2),
        "coordinateCount": len(all_pts),
    }

    os.makedirs(os.path.dirname(os.path.abspath(args.out_json)), exist_ok=True)
    with open(args.out_json, "w", encoding="utf-8") as f:
        json.dump(out_data, f, ensure_ascii=False, indent=2)

    print(
        f"Saved boundary '{args.name}' ({len(all_pts)} pts, area={total_area:.1f} px^2) -> {args.out_json}"
    )


if __name__ == "__main__":
    main()
