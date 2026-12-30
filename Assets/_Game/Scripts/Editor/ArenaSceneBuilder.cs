using System.Linq;
using TuTien.Arena;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace TuTien.EditorTools
{
    /// Dựng lại cảnh sân thử từ đầu. Chạy lại bao nhiêu lần cũng ra cùng một cảnh.
    public static class ArenaSceneBuilder
    {
        public const string ScenePath = "Assets/_Game/Scenes/SanThuVfx.unity";
        // Đúng thứ tự của enum VfxShader
        static readonly string[] ShaderNames = { "TuTien/VfxSlash", "TuTien/VfxParticle", "TuTien/VfxBolt", "TuTien/VfxDecal", "TuTien/VfxSurface", "TuTien/Solid", "TuTien/VfxDistort" };

        [MenuItem("Tu Tiên/Dựng lại cảnh sân thử", priority = 1)]
        static void BuildFromMenu() { if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) Build(); }

        public static void Build()
        {
            var scene = EditorSceneManager.OpenScene(ScenePath, OpenSceneMode.Single);
            foreach (var root in scene.GetRootGameObjects()) Object.DestroyImmediate(root);

            RenderSettings.skybox = null; RenderSettings.fog = false;
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.15f, 0.19f, 0.30f).gamma;
            RenderSettings.ambientEquatorColor = new Color(0.11f, 0.13f, 0.195f).gamma;
            RenderSettings.ambientGroundColor = new Color(0.07f, 0.07f, 0.09f).gamma;
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;

            var camGo = new GameObject("Máy quay") { tag = "MainCamera" };
            camGo.transform.SetPositionAndRotation(new Vector3(0, 3.4f, -9.2f), Quaternion.Euler(20, 0, 0));
            var cam = camGo.AddComponent<Camera>();
            cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = new Color(0.030f, 0.040f, 0.070f).gamma;
            cam.fieldOfView = 50; cam.nearClipPlane = 0.1f; cam.farClipPlane = 200; cam.allowHDR = true;
            camGo.AddComponent<AudioListener>();
            var data = cam.GetUniversalAdditionalCameraData();
            data.renderPostProcessing = true; data.antialiasing = AntialiasingMode.SubpixelMorphologicalAntiAliasing;

            var sun = new GameObject("Nắng chạng vạng").AddComponent<Light>();
            sun.type = LightType.Directional; sun.color = new Color(1f, 0.887f, 0.748f).gamma; sun.intensity = 1.15f; sun.shadows = LightShadows.Soft;
            sun.transform.rotation = Quaternion.LookRotation(-new Vector3(0.45f, 0.75f, -0.35f));
            RenderSettings.sun = sun;

            var volume = new GameObject("Hậu kỳ").AddComponent<Volume>();
            volume.isGlobal = true; volume.sharedProfile = Load<VolumeProfile>("Assets/_Game/Settings/SanThuProfile.asset");

            var arena = new GameObject("Sân thử").AddComponent<ArenaBootstrap>();
            var so = new SerializedObject(arena);
            so.FindProperty("design").objectReferenceValue = Load<TextAsset>("Assets/_Game/Data/tutien-design.json");
            var list = so.FindProperty("vfxShaders"); list.arraySize = ShaderNames.Length;
            for (int i = 0; i < ShaderNames.Length; i++)
            {
                var shader = Shader.Find(ShaderNames[i]);
                if (shader == null) throw new System.InvalidOperationException("Thiếu shader " + ShaderNames[i]);
                list.GetArrayElementAtIndex(i).objectReferenceValue = shader;
            }
            so.FindProperty("cam").objectReferenceValue = cam;
            so.FindProperty("volume").objectReferenceValue = volume;
            so.ApplyModifiedPropertiesWithoutUndo();
            arena.gameObject.AddComponent<ArenaHud>();

            EditorSceneManager.MarkSceneDirty(scene);
            if (!EditorSceneManager.SaveScene(scene)) throw new System.InvalidOperationException("Không lưu được " + ScenePath);
            Debug.Log("[TuTien] Đã dựng cảnh " + ScenePath);
        }

        static T Load<T>(string path) where T : Object
        {
            var a = AssetDatabase.LoadAssetAtPath<T>(path);
            return a != null ? a : throw new System.InvalidOperationException("Thiếu file " + path);
        }

        /// Dùng từ dòng lệnh: kiểm mọi shader, dựng cảnh, rồi thoát với mã lỗi rõ ràng.
        public static void BuildBatch()
        {
            try { CheckShaders(); Build(); EditorApplication.Exit(0); }
            catch (System.Exception e) { Debug.LogException(e); EditorApplication.Exit(1); }
        }

        static void CheckShaders()
        {
            foreach (string n in ShaderNames)
            {
                var s = Shader.Find(n); if (s == null) throw new System.InvalidOperationException("Thiếu shader " + n);
                var m = new Material(s);
                for (int p = 0; p < m.passCount; p++) ShaderUtil.CompilePass(m, p, true);
                Object.DestroyImmediate(m);
                foreach (var msg in ShaderUtil.GetShaderMessages(s)) Debug.Log("[TuTien] " + n + " " + msg.severity + " dòng " + msg.line + ": " + msg.message);
                if (ShaderUtil.GetShaderMessages(s).Any(x => x.severity == UnityEditor.Rendering.ShaderCompilerMessageSeverity.Error)) throw new System.InvalidOperationException("Shader lỗi: " + n);
                Debug.Log("[TuTien] Shader đạt: " + n);
            }
        }

        /// Bản chạy riêng để đo hiệu năng và chụp ảnh: Captures/ban-do/SanThu.exe -sanThuDo <thư mục ra>
        public static void BuildPlayerBatch()
        {
            var r = BuildPipeline.BuildPlayer(new BuildPlayerOptions { scenes = new[] { ScenePath }, locationPathName = "Captures/ban-do/SanThu.exe", target = BuildTarget.StandaloneWindows64, options = BuildOptions.None });
            Debug.Log("[TuTien] Build " + r.summary.result + ", lỗi " + r.summary.totalErrors);
            EditorApplication.Exit(r.summary.result == UnityEditor.Build.Reporting.BuildResult.Succeeded ? 0 : 1);
        }

        /// Mở cảnh rồi vào Play Mode. Đi cùng -sanThuDo thì ArenaProbe tự chạy hết các chiêu và tự thoát.
        public static void PlayBatch() { EditorSceneManager.OpenScene(ScenePath); EditorApplication.EnterPlaymode(); }
    }
}
