#!/usr/bin/env bash
# Dựng công cụ xem trước rồi vẽ một chiêu. Cần: dotnet 8, glslang-tools, spirv-cross, python3 (moderngl, numpy, pillow), ffmpeg.
# MATH_SRC trỏ tới thư mục gói com.unity.mathematics (trong Library/PackageCache sau khi mở dự án bằng Unity).
# Ví dụ: Tools/VfxPreview/xem.sh ha_chuoc_hoa/Q ra.png 2 --times 0.5,1.2,1.4 --cam 14,6,-14
set -euo pipefail
repo="$(cd "$(dirname "$0")/../.." && pwd)"; out="${PREVIEW_OUT:-/tmp/vfx-preview}"; id="$1"; file="$2"; tier="${3:-0}"; shift 3 || shift $#
src="${MATH_SRC:-$(ls -d "$repo"/Library/PackageCache/com.unity.mathematics* 2>/dev/null | head -1 || true)}"
if [ ! -f "$out/bin/VfxPreview.dll" ] || [ -n "$(find "$repo/Assets/_Game/Scripts/Core" "$repo/Tools/VfxPreview" -newer "$out/bin/VfxPreview.dll" -name '*.cs')" ]; then
  dotnet build "$repo/Tools/VfxPreview" -v q --nologo -p:PreviewOut="$out" -p:MathSrc="$src" >"$out.log" 2>&1 || { grep -E 'error' "$out.log" | sort -u | head -30; exit 1; }
fi
[ -f "$out/noise/noise.raw" ] || dotnet "$out/bin/VfxPreview.dll" "$repo" "$out/noise" noise 0 60
work="$out/$(echo "$id" | tr '/@' '__')_$tier"
dotnet "$out/bin/VfxPreview.dll" "$repo" "$work" "$id" "$tier" "${FPS:-60}"
python3 "$repo/Tools/VfxPreview/render.py" "$repo" "$work" "$file" --fps "${FPS:-60}" "$@"
