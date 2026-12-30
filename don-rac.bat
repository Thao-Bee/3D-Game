@echo off
rem Dọn rác dự án. Cách dùng:  don-rac.bat        hỏi rồi mới xoá
rem                            don-rac.bat xem    chỉ xem trước, không xoá gì
rem                            don-rac.bat sau    dọn sâu, thêm thư mục Library
rem Thêm "xem" sau "sau" để xem trước chế độ dọn sâu.
chcp 65001 >nul
set "DR_FILE=%~f0"
set "DR_ROOT=%~dp0."
set "DR_ARGS=%*"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:DR_FILE,[Text.Encoding]::UTF8); & ([scriptblock]::Create($t.Substring($t.LastIndexOf('#PS#')+4)))"
set "DR_CODE=%errorlevel%"
if "%~1"=="" pause
exit /b %DR_CODE%
#PS#
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath($env:DR_ROOT)
$opt = @(("" + $env:DR_ARGS).Split(' ', [StringSplitOptions]::RemoveEmptyEntries))
foreach ($o in $opt) { if ('xem','sau' -notcontains $o) { Write-Host "Không hiểu tham số '$o'. Chỉ có: xem, sau."; exit 2 } }
$preview = $opt -contains 'xem'; $deep = $opt -contains 'sau'
if (-not (Test-Path -LiteralPath "$root\ProjectSettings\ProjectVersion.txt")) { Write-Host 'File này phải nằm ở thư mục gốc của dự án Unity.'; exit 2 }

# Unity giữ khoá file này suốt lúc mở dự án
$lock = "$root\Temp\UnityLockfile"
if (Test-Path -LiteralPath $lock) {
    try { $h = [IO.File]::Open($lock, 'Open', 'ReadWrite', 'None'); $h.Close() }
    catch { Write-Host 'Unity đang mở dự án này. Hãy đóng Unity rồi chạy lại.'; exit 3 }
}

# Danh sách cố định, không nhận đường dẫn từ bên ngoài
$paths = New-Object Collections.Generic.List[string]
foreach ($d in 'Temp','Logs','obj','Captures') { $paths.Add("$root\$d") }
if (Test-Path -LiteralPath "$root\Assets\_Sandbox") { Get-ChildItem -LiteralPath "$root\Assets\_Sandbox" -Force | Where-Object { 'README.md','README.md.meta' -notcontains $_.Name } | ForEach-Object { $paths.Add($_.FullName) } }
if (Test-Path -LiteralPath "$root\_DotWork") { Get-ChildItem -LiteralPath "$root\_DotWork" -Directory -Force | Where-Object { -not ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) } | ForEach-Object { $paths.Add("$($_.FullName)\nhap") } }
if ($deep) { $paths.Add("$root\Library") }

$items = @(); $total = 0
foreach ($p in $paths) {
    if (-not (Test-Path -LiteralPath $p)) { continue }
    $i = Get-Item -LiteralPath $p -Force
    if ($i.Attributes -band [IO.FileAttributes]::ReparsePoint) { Write-Host "Bỏ qua liên kết: $p"; continue }
    $size = 0
    if ($i.PSIsContainer) { Get-ChildItem -LiteralPath $p -Recurse -Force -File -ErrorAction SilentlyContinue | ForEach-Object { $size += $_.Length } } else { $size = $i.Length }
    $items += $i; $total += $size
    Write-Host ('{0,10:N1} MB  {1}' -f ($size / 1MB), $p.Substring($root.Length + 1))
}
if ($items.Count -eq 0) { Write-Host 'Không có gì để dọn.'; exit 0 }
Write-Host ('{0,10:N1} MB  tổng cộng' -f ($total / 1MB))
if ($deep) { Write-Host 'Library sẽ được Unity tạo lại ở lần mở sau, lần đó mở lâu hơn.' }
if ($preview) { Write-Host 'Chế độ xem trước, chưa xoá gì.'; exit 0 }
if ((Read-Host 'Xoá hẳn các mục trên, không vào Thùng rác? Gõ XOA để đồng ý') -cne 'XOA') { Write-Host 'Đã thôi, chưa xoá gì.'; exit 0 }
$bad = 0
foreach ($i in $items) {
    try { if ($i.PSIsContainer) { [IO.Directory]::Delete($i.FullName, $true) } else { [IO.File]::Delete($i.FullName) } }
    catch { $bad++; Write-Host "Không xoá được $($i.FullName): $($_.Exception.Message)" }
}
if ($bad) { exit 1 }
Write-Host 'Đã dọn xong.'
