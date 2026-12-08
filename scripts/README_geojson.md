# Hướng dẫn sử dụng `fetch_geojson_boundary.py` cùng `fetch_map_tiles.py`

## Mục đích
Xuất chuỗi đường vẽ SVG (`svgPathD`) của ranh giới tỉnh/thành phố/phường/xã khớp chính xác hệ tọa độ pixel Web Mercator với ảnh bản đồ nền tạo bởi `fetch_map_tiles.py`, dùng trực tiếp cho `GlowingBoundaryPolygon` và `ProvinceSpotlightMap` trong `templates/effects/Map3DPrimitives.tsx`.

## Quy trình 2 bước

### Bước 1: Tải ảnh nền bản đồ bằng `fetch_map_tiles.py`
Ghi nhớ các thông số `--zoom` và góc lưới tile gốc `x0`, `y0` (tính từ `--min-lon`, `--max-lat` theo công thức `floor(latlon_to_tile_xy)`):

```bash
python fetch_map_tiles.py \
  --style satellite \
  --zoom 13 \
  --min-lon 106.03 --min-lat 21.15 --max-lon 106.12 --max-lat 21.22 \
  --out-image public/maps/bacninh_sat_z13.jpg \
  --out-meta src/maps/bacninh_meta.json
```

### Bước 2: Kéo ranh giới hành chính bằng `fetch_geojson_boundary.py`

#### Cách A — Lấy trực tiếp từ OpenStreetMap Overpass API
Ví dụ với **Phường Kinh Bắc, Bắc Ninh** (`admin_level=8`):

```bash
python fetch_geojson_boundary.py \
  --name "Phường Kinh Bắc" \
  --admin-level 8 \
  --zoom 13 \
  --tile-origin-x 6510 \
  --tile-origin-y 3592 \
  --simplify 1.5 \
  --out-json src/maps/kinhbac_boundary.json
```

#### Cách B — Dùng file GeoJSON cục bộ (offline / ranh giới dự án tự vẽ)
```bash
python fetch_geojson_boundary.py \
  --name "Vinhomes King Park (~270 ha)" \
  --geojson-file raw/kingpark_boundary.geojson \
  --zoom 13 \
  --tile-origin-x 6510 \
  --tile-origin-y 3592 \
  --out-json src/maps/kingpark_boundary.json
```

## Đưa vào Remotion
Import `kinhbac_boundary.json` vào component bản đồ và truyền `svgPathD`, `centroid.x`, `centroid.y` vào:
- `GlowingBoundaryPolygon`: tô ranh giới đỏ phát sáng trên bản đồ vệ tinh nghiêng.
- `ProvinceSpotlightMap`: làm nổi riêng địa giới tỉnh/phường trên nền tối để đặt `DocumentCutoutCard`.
