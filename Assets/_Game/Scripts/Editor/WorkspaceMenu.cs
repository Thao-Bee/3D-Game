using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace TuTien.EditorTools
{
    /// Menu "Tu Tiên": mở sân thử và dọn rác. Chỉ đụng tới các thư mục được liệt kê ở đây.
    static class WorkspaceMenu
    {
        const string Scene = "Assets/_Game/Scenes/SanThuVfx.unity", Sandbox = "Assets/_Sandbox";
        static readonly string[] Outside = { "Builds", "Captures", "Logs", "MemoryCaptures", "Recordings" };

        [MenuItem("Tu Tiên/Mở sân thử VFX", priority = 0)]
        static void OpenArena() { if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) EditorSceneManager.OpenScene(Scene); }

        [MenuItem("Tu Tiên/Dọn rác", priority = 20)]
        static void Clean()
        {
            string[] junk = AssetDatabase.IsValidFolder(Sandbox) ? Directory.GetFileSystemEntries(Sandbox) : new string[0];
            string list = "";
            foreach (string f in junk) if (IsJunk(f)) list += "\n" + f.Replace('\\', '/');
            foreach (string d in Outside) if (Directory.Exists(d)) list += "\n" + d + "/";
            if (list.Length == 0) { EditorUtility.DisplayDialog("Dọn rác", "Không có gì để dọn.", "Đóng"); return; }
            if (!EditorUtility.DisplayDialog("Dọn rác", "Xoá những mục sau?\n" + list, "Xoá", "Thôi")) return;
            foreach (string f in junk) if (IsJunk(f)) AssetDatabase.DeleteAsset(f.Replace('\\', '/'));
            foreach (string d in Outside) if (Directory.Exists(d)) FileUtil.DeleteFileOrDirectory(d);
            AssetDatabase.Refresh();
            Debug.Log("Đã dọn rác:" + list);
        }

        static bool IsJunk(string path) => !path.EndsWith(".meta") && Path.GetFileName(path) != "README.md";
    }
}
