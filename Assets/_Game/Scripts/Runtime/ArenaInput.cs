using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;

namespace TuTien.Arena
{
    /// Đọc bàn phím, chuột và tay cầm. Mọi phím của sân thử nằm ở đây.
    public static class ArenaInput
    {
        static bool Down(Key k) { var b = Keyboard.current; return b != null && b[k].wasPressedThisFrame; }
        static bool Held(Key k) { var b = Keyboard.current; return b != null && b[k].isPressed; }
        static bool Up(Key k) { var b = Keyboard.current; return b != null && b[k].wasReleasedThisFrame; }
        static bool PadDown(ButtonControl c) => c != null && c.wasPressedThisFrame;
        static bool PadHeld(ButtonControl c) => c != null && c.isPressed;
        static bool PadUp(ButtonControl c) => c != null && c.wasReleasedThisFrame;
        static Gamepad Pad => Gamepad.current;
        static bool Locked => Cursor.lockState == CursorLockMode.Locked;

        public static Vector2 Move
        {
            get
            {
                var v = new Vector2((Held(Key.D) ? 1 : 0) - (Held(Key.A) ? 1 : 0), (Held(Key.W) ? 1 : 0) - (Held(Key.S) ? 1 : 0));
                if (Pad != null) v += Pad.leftStick.ReadValue();
                return Vector2.ClampMagnitude(v, 1f);
            }
        }
        public static Vector2 Look
        {
            get
            {
                var v = Vector2.zero; var m = Mouse.current;
                if (m != null && (Locked || m.rightButton.isPressed)) v = m.delta.ReadValue() * 0.12f;
                if (Pad != null) v += Pad.rightStick.ReadValue() * (160f * Time.unscaledDeltaTime);
                return v;
            }
        }
        public static float Zoom => Mouse.current != null && Locked ? Mouse.current.scroll.ReadValue().y : 0f;

        public static bool AttackDown => Down(Key.J) || Locked && Mouse.current != null && Mouse.current.leftButton.wasPressedThisFrame || PadDown(Pad?.buttonWest);
        public static bool AttackHeld => Held(Key.J) || Locked && Mouse.current != null && Mouse.current.leftButton.isPressed || PadHeld(Pad?.buttonWest);
        public static bool HeavyDown => Down(Key.F);
        public static bool SkillDown => Down(Key.E) || PadDown(Pad?.rightShoulder);
        public static bool SkillHeld => Held(Key.E) || PadHeld(Pad?.rightShoulder);
        public static bool SkillUp => Up(Key.E) || PadUp(Pad?.rightShoulder);
        public static bool UltimateDown => Down(Key.Q) || PadDown(Pad?.buttonNorth);
        public static bool DashDown => Down(Key.Space) || Down(Key.LeftShift) || PadDown(Pad?.buttonSouth);
        public static int Digit { get { for (int i = 0; i < 6; i++) if (Down(Key.Digit1 + i)) return i + 1; return 0; } }
        public static bool CursorToggle => Down(Key.Tab);
        public static bool Pause => Down(Key.P);
        public static bool StepFrame => Down(Key.O);
        public static bool Slower => Down(Key.LeftBracket);
        public static bool Faster => Down(Key.RightBracket);
        public static bool Reset => Down(Key.R);
        public static bool Capture => Down(Key.F12);
        public static bool HudToggle => Down(Key.F1);
    }
}
