using System;
using System.Collections.Generic;
using Unity.Mathematics;

namespace TuTien.Combat
{
    // Tên trường trùng khoá trong Assets/_Game/Data/tutien-design.json. Khoá không khai báo ở đây sẽ bị bỏ qua.
    [Serializable] public class DesignFile { public DesignRules rules; public ElementDef[] elements; public ReactionDef[] reactions; public CharacterDef[] characters; }

    [Serializable] public class DesignRules
    {
        public int fps = 60, inputBufferFrames = 10;
        public DashRule dash; public LinhLucRule linhLuc; public KhiTheRule khiThe; public MarkRule mark; public PoiseRule poise;
    }
    [Serializable] public class DashRule { public int startup, active, recovery, cancel, invuln; public float stamina; }
    [Serializable] public class LinhLucRule { public float @base, regenPerSec, perLightHit; }
    [Serializable] public class KhiTheRule { public float max, perLightHit, perSkill, perReaction; }
    [Serializable] public class MarkRule { public float weakUnits, strongUnits, maxUnits, weakSeconds, strongSeconds, applyResetSeconds; public int applyEveryHits; }
    [Serializable] public class PoiseRule { public float max, regenDelay, breakSeconds, breakDmgMul; }

    [Serializable] public class ElementDef { public string id, primary, shadow, accent; }
    [Serializable] public class ReactionDef { public string mark, trigger, name, kind, effect; public float dmgMul, markConsumed, poiseBonus; }

    [Serializable] public class CharacterDef
    {
        public string id, name, weapon, role, concept, mechanic, element;
        public MoveDef[] light, moves;
        public ComboDef[] combos;

        public MoveDef Find(string moveId)
        {
            foreach (var m in light) if (m.id == moveId) return m;
            foreach (var m in moves) if (m.id == moveId) return m;
            return null;
        }
    }

    [Serializable] public class ComboDef { public string name, note; public string[] seq; }

    [Serializable] public class MoveDef
    {
        public string id, name, motion, shape, gameplay;
        public int startup, active, recovery, cancel, hits, hitstop, charges, invuln;
        public float mv, poise, gauge, range, linhLuc, cooldown;

        public float Startup => startup / 60f;
        public float Active => active / 60f;
        public float Total => (startup + active + recovery) / 60f;
        public float Cancel => cancel / 60f;
        public string Label => string.IsNullOrEmpty(name) ? motion : name;

        /// Vùng đánh suy từ mô tả hình dạng trong bản thiết kế.
        public HitArea Area()
        {
            string s = shape ?? "";
            float deg = 0; bool num = false;
            foreach (char c in s) if (c >= '0' && c <= '9') { deg = deg * 10 + (c - '0'); num = true; } else if (num) break;
            if (s.StartsWith("Cung") && num || s.StartsWith("Quạt")) return new HitArea(HitKind.Fan, range, num ? deg : 100f);
            if (s.StartsWith("Đường thẳng") || s.StartsWith("Lao thẳng")) return new HitArea(HitKind.Line, range, 0.9f);
            if (s.StartsWith("Bổ") || s.StartsWith("Vòng cung lên") || s.StartsWith("Chữ X") || s.StartsWith("Bán nguyệt")) return new HitArea(HitKind.Fan, range, 100f);
            return new HitArea(HitKind.Circle, range, 360f);
        }
    }

    public enum HitKind { Fan, Line, Circle }

    public readonly struct HitArea
    {
        public readonly HitKind Kind; public readonly float Range, Size;
        public HitArea(HitKind k, float range, float size) { Kind = k; Range = range; Size = size; }

        /// local: vị trí mục tiêu trong hệ toạ độ người đánh. body: bán kính thân mục tiêu.
        public bool Contains(float3 local, float body)
        {
            float d = math.length(local.xz);
            if (Kind == HitKind.Line) return local.z > -body && local.z < Range + body && math.abs(local.x) < Size + body;
            if (d > Range + body) return false;
            if (Kind == HitKind.Circle || d < body) return true;
            float half = math.radians(Size * 0.5f) + math.asin(math.saturate(body / math.max(d, 1e-3f)));
            return math.abs(math.atan2(local.x, local.z)) <= half;
        }
    }

    public static class Element
    {
        /// Màu linear từ mã hex sRGB.
        public static float3 Hex(string hex)
        {
            int v = Convert.ToInt32(hex.TrimStart('#'), 16);
            var c = new float3((v >> 16) & 255, (v >> 8) & 255, v & 255) / 255f;
            return math.select(math.pow((c + 0.055f) / 1.055f, 2.4f), c / 12.92f, c <= 0.04045f);
        }

        public static ReactionDef FindReaction(ReactionDef[] all, string mark, string trigger)
        {
            if (string.IsNullOrEmpty(mark) || mark == trigger) return null;
            ReactionDef any = null;
            foreach (var r in all)
            {
                if (r.trigger != trigger) continue;
                if (r.mark == mark) return r;
                if (r.mark == "*") any = r;
            }
            return any;
        }
    }
}
