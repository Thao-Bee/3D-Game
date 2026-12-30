using System.Collections.Generic;
using TuTien.Combat;
using Unity.Mathematics;

namespace TuTien.Vfx
{
    /// Tra công thức VFX theo mã "nhân vật/chiêu". Dựng một lần rồi giữ lại, không cấp phát trong lúc đánh.
    public sealed class VfxLibrary
    {
        public static readonly string[] Ready = { "tham_vo_phong", "ha_chuoc_hoa", "luc_kinh_trap" };

        readonly DesignFile design;
        readonly Dictionary<(string, int), VfxRecipe> cache = new Dictionary<(string, int), VfxRecipe>();

        public VfxLibrary(DesignFile design) { this.design = design; }

        /// Trả về null nếu chưa có công thức cho mã này.
        public VfxRecipe Get(string id, int mastery)
        {
            if (cache.TryGetValue((id, mastery), out var r)) return r;
            MoveDef move = null;
            int slash = id.IndexOf('/');
            string owner = id.Substring(0, slash), key = id.Substring(slash + 1);
            int at = key.IndexOf('@');
            if (at >= 0) key = key.Substring(0, at);
            foreach (var c in design.characters) if (c.id == owner) move = c.Find(key);
            r = RecipesKim.Build(id, move, mastery) ?? RecipesHoa.Build(id, move, mastery) ?? RecipesLoi.Build(id, move, mastery) ?? Common(id);
            cache[(id, mastery)] = r;
            return r;
        }

        static VfxRecipe Common(string id)
        {
            if (id != "Chung/dash") return null;
            var r = new VfxRecipe(id);
            r.Add(Fx.Bui.Smoke(0, 0.55f, 10, new float3(0, 0.08f, 0), 0.25f, 1.6f, 0.4f, 0.42f, 0.4f));
            r.Add(Fx.Bui.Ring(0, 0.3f, 1.5f, 0.2f, 0.8f));
            r.Add(Fx.Bui.Warp(0.02f, 0.28f, new float3(0, 1f, 0.6f), 1.7f, 0.07f));
            return r;
        }

        /// Dựng sẵn mọi chiêu của một nhân vật để lần tung đầu tiên không khựng.
        public IEnumerable<VfxRecipe> Prewarm(CharacterDef c)
        {
            for (int tier = 0; tier < 3; tier++)
            {
                foreach (var m in c.light) { var r = Get(c.id + "/" + m.id, tier); if (r != null) yield return r; }
                foreach (var m in c.moves)
                {
                    var r = Get(c.id + "/" + m.id, tier); if (r != null) yield return r;
                    r = Get(c.id + "/" + m.id + "@target", tier); if (r != null) yield return r;
                }
                foreach (string k in new[] { "/hit", "/marker", "/marker_pop", "/refract" }) { var r = Get(c.element + k, tier); if (r != null) yield return r; }
            }
        }
    }
}
