using System.Collections.Generic;
using TuTien.Vfx;
using Unity.Mathematics;
using UnityEngine;

namespace TuTien.Puppet
{
    /// Hiển thị con rối: mỗi bộ phận một MeshRenderer, vị trí lấy từ PuppetRig.
    public sealed class PuppetView
    {
        static readonly Dictionary<PartMesh, Mesh> Meshes = new Dictionary<PartMesh, Mesh>();
        static readonly int ColA = Shader.PropertyToID("_ColA"), ColB = Shader.PropertyToID("_ColB"), ColC = Shader.PropertyToID("_ColC"), P2 = Shader.PropertyToID("_P2");

        public readonly Transform Root;
        public readonly Pose Pose = new Pose();
        readonly float4x4[] joints = new float4x4[(int)Joint.Count];
        readonly Material material;
        List<Part> parts; readonly List<MeshRenderer> renderers = new List<MeshRenderer>();
        readonly MaterialPropertyBlock block = new MaterialPropertyBlock();
        Color wood, accent; float lastFlash = -1f;

        public PuppetView(string name, Material material) { Root = new GameObject(name).transform; this.material = material; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
        static void ResetStatics() => Meshes.Clear();

        public void Dress(string weapon, float3 woodColor, float3 accentColor)
        {
            for (int i = Root.childCount - 1; i >= 0; i--) Object.Destroy(Root.GetChild(i).gameObject);
            renderers.Clear(); parts = PuppetRig.Body(weapon);
            wood = new Color(woodColor.x, woodColor.y, woodColor.z); accent = new Color(accentColor.x, accentColor.y, accentColor.z);
            foreach (var p in parts)
            {
                if (!Meshes.TryGetValue(p.Mesh, out var mesh) || mesh == null) Meshes[p.Mesh] = mesh = VfxSystem.ToMesh(PuppetRig.Mesh(p.Mesh), "Puppet " + p.Mesh);
                var go = new GameObject(p.Joint + " " + p.Mesh); go.transform.SetParent(Root, false);
                go.AddComponent<MeshFilter>().sharedMesh = mesh;
                var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = material; renderers.Add(r);
            }
            lastFlash = -1f; SetFlash(0f);
        }

        public void SetFlash(float flash)
        {
            if (Mathf.Abs(flash - lastFlash) < 0.01f) return;
            lastFlash = flash;
            for (int i = 0; i < parts.Count; i++)
            {
                int paint = parts[i].Paint;
                Color c = paint == 0 ? wood : paint == 1 ? accent * 0.35f + new Color(0.05f, 0.05f, 0.05f) : new Color(0.55f, 0.57f, 0.62f);
                block.SetVector(ColA, new Vector4(accent.r, accent.g, accent.b, paint == 1 ? 0.8f : 0.15f));
                block.SetVector(ColB, new Vector4(c.r, c.g, c.b, paint == 2 ? 0.9f : 0.3f));
                block.SetVector(ColC, new Vector4(c.r * 0.45f, c.g * 0.45f, c.b * 0.45f, 0));
                block.SetVector(P2, new Vector4(0, 0, flash, 0));
                renderers[i].SetPropertyBlock(block);
            }
        }

        public void Show(bool on) { if (Root.gameObject.activeSelf != on) Root.gameObject.SetActive(on); }

        /// yaw, lift: phần xoay và nhấc thêm do động tác, không đổi vị trí logic.
        public void Apply(Vector3 pos, float facing, float yaw = 0, float lift = 0)
        {
            Root.SetPositionAndRotation(pos + Vector3.up * lift, Quaternion.Euler(0, facing + yaw, 0));
            PuppetRig.Solve(Pose, joints);
            for (int i = 0; i < parts.Count; i++)
            {
                var p = parts[i]; var j = joints[(int)p.Joint]; var t = renderers[i].transform;
                t.localPosition = math.transform(j, p.Pos);
                t.localRotation = math.mul(new quaternion(j), quaternion.EulerZXY(math.radians(p.Euler)));
                t.localScale = p.Scale;
            }
        }
    }
}
