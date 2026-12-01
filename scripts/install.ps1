#Requires -Version 5.1
<#
.SYNOPSIS
    grok-build-zh 一键安装脚本 (Windows PowerShell)

.PARAMETER Mode
    安装模式: full (默认: 预编译二进制 + 轻量中文包) | lite (仅轻量中文包) | build (本地源码编译)

.PARAMETER Repo
    GitHub 仓库地址 (例如: yourname/grok-build-zh)

.PARAMETER Version
    Release 版本标签 (默认: latest)
#>

param(
    [ValidateSet("desktop", "full", "lite", "build")]
    [string]$Mode = "desktop",
    [string]$AppDir = "",
    [string]$Repo = $(if ($env:GROK_ZH_REPO) { $env:GROK_ZH_REPO } else { "Johnson-41/grok-build-zh" }),
    [string]$Version = $(if ($env:GROK_ZH_VERSION) { $env:GROK_ZH_VERSION } else { "latest" }),
    [string]$GrokHome = $(if ($env:GROK_HOME) { $env:GROK_HOME } else { Join-Path $HOME ".grok" }),
    [string]$BinDir = $(Join-Path $env:LOCALAPPDATA "grok-build-zh\bin")
)

$ErrorActionPreference = "Stop"

function Write-Info($msg) { Write-Host "[grok-build-zh] $msg" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "[完成] $msg" -ForegroundColor Green }
function Write-Warn($msg) { Write-Host "[提示] $msg" -ForegroundColor Yellow }

function Get-SourceRoot {
    $scriptRoot = $PSScriptRoot
    if ($scriptRoot -and (Test-Path (Join-Path $scriptRoot "..\lite-pack"))) {
        return (Resolve-Path (Join-Path $scriptRoot "..")).Path
    }
    $tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("grok-build-zh-" + [Guid]::NewGuid().ToString("N"))
    Write-Info "正在拉取汉化包仓库 https://github.com/$Repo.git ..."
    git clone --depth 1 "https://github.com/$Repo.git" $tmp | Out-Null
    return $tmp
}

function Merge-AgentsMd([string]$SrcFile, [string]$DstFile) {
    $srcContent = (Get-Content -Raw -Encoding UTF8 $SrcFile).Trim()
    if (-not (Test-Path $DstFile)) {
        Set-Content -Encoding UTF8 -Path $DstFile -Value ($srcContent + "`n")
        Write-Ok "已创建中文全局规范: $DstFile"
        return
    }
    $dstContent = Get-Content -Raw -Encoding UTF8 $DstFile
    $pattern = "(?s)<!-- grok-build-zh:start -->.*?<!-- grok-build-zh:end -->"
    if ([regex]::IsMatch($dstContent, $pattern)) {
        $updated = [regex]::Replace($dstContent, $pattern, $srcContent)
    } else {
        $sep = if ($dstContent.Trim().Length -gt 0) { "`n`n" } else { "" }
        $updated = $dstContent.TrimEnd() + $sep + $srcContent + "`n"
    }
    Set-Content -Encoding UTF8 -Path $DstFile -Value $updated
    Write-Ok "已安全更新中文全局规范区块: $DstFile（原有规则已保留）"
}

function Install-LitePack([string]$RootDir) {
    $liteDir = Join-Path $RootDir "lite-pack"
    $skillsDst = Join-Path $GrokHome "skills"
    New-Item -ItemType Directory -Force -Path $skillsDst | Out-Null

    Merge-AgentsMd (Join-Path $liteDir "AGENTS.zh-CN.md") (Join-Path $GrokHome "AGENTS.md")

    Get-ChildItem -Directory (Join-Path $liteDir "skills") | ForEach-Object {
        $target = Join-Path $skillsDst $_.Name
        if (Test-Path $target) { Remove-Item -Recurse -Force $target }
        Copy-Item -Recurse -Force $_.FullName $target
    }
    Copy-Item -Force (Join-Path $liteDir "config.zh-CN.toml") (Join-Path $GrokHome "config.zh-CN.toml")
    Copy-Item -Force (Join-Path $liteDir "CHEATSHEET.zh-CN.md") (Join-Path $GrokHome "CHEATSHEET.zh-CN.md")
    Write-Ok "已安装轻量中文技能包、配置模板与中文速查手册至 $GrokHome"
}

function Ensure-UserPath([string]$Dir) {
    $currentPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($currentPath -notlike "*$Dir*") {
        [Environment]::SetEnvironmentVariable("Path", "$currentPath;$Dir", "User")
        Write-Ok "已将 $Dir 添加到用户 PATH（重启终端后生效）"
    }
}

function Install-PrebuiltBinary {
    if ($Repo -like "*YOUR_GITHUB_USERNAME*") {
        Write-Warn "尚未配置实际 GitHub 仓库地址 (-Repo)，跳过预编译二进制下载。"
        return
    }
    $target = "x86_64-pc-windows-msvc"
    $url = if ($Version -eq "latest") {
        "https://github.com/$Repo/releases/latest/download/grok-zh-$target.zip"
    } else {
        "https://github.com/$Repo/releases/download/$Version/grok-zh-$target.zip"
    }

    $tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("grok-zh-bin-" + [Guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Force -Path $tmp | Out-Null
    $zipPath = Join-Path $tmp "grok-zh.zip"

    Write-Info "正在下载 Windows 预编译中文版: $url"
    try {
        Invoke-WebRequest -Uri $url -OutFile $zipPath -UseBasicParsing
    } catch {
        Write-Warn "下载预编译包失败（可能尚未发布 Windows Release），可改用 -Mode build 本地编译。"
        Remove-Item -Recurse -Force $tmp
        return
    }

    Expand-Archive -Path $zipPath -DestinationPath $tmp -Force
    $exe = Get-ChildItem -Path $tmp -Recurse -Filter "grok-zh.exe" | Select-Object -First 1
    if (-not $exe) {
        Remove-Item -Recurse -Force $tmp
        throw "压缩包中未找到 grok-zh.exe"
    }

    New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
    Copy-Item -Force $exe.FullName (Join-Path $BinDir "grok-zh.exe")
    Remove-Item -Recurse -Force $tmp
    Ensure-UserPath $BinDir
    Write-Ok "已安装中文 TUI 命令: $(Join-Path $BinDir 'grok-zh.exe')"
}

function Build-FromSource([string]$RootDir) {
    if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
        throw "本地编译需要 Rust 工具链 (cargo)，请先安装 https://rustup.rs"
    }
    $work = Join-Path ([System.IO.Path]::GetTempPath()) ("grok-zh-build-" + [Guid]::NewGuid().ToString("N"))
    Write-Info "正在克隆上游 xai-org/grok-build ..."
    git clone --depth 1 "https://github.com/xai-org/grok-build.git" $work

    Write-Info "正在注入简体中文补丁..."
    python (Join-Path $RootDir "tools\validate_dict.py") (Join-Path $RootDir "i18n\zh-CN")
    python (Join-Path $RootDir "tools\patch_upstream.py") --upstream $work --dict-dir (Join-Path $RootDir "i18n\zh-CN")

    Write-Info "正在编译 xai-grok-pager-bin (Release 模式)..."
    Push-Location $work
    try {
        cargo build --release -p xai-grok-pager-bin
    } finally {
        Pop-Location
    }

    $built = @(
        (Join-Path $work "target\release\grok.exe"),
        (Join-Path $work "target\release\xai-grok-pager-bin.exe")
    ) | Where-Object { Test-Path $_ } | Select-Object -First 1

    if (-not $built) { throw "未找到编译产物，请检查上游 binary 名称。" }
    New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
    Copy-Item -Force $built (Join-Path $BinDir "grok-zh.exe")
    Remove-Item -Recurse -Force $work
    Ensure-UserPath $BinDir
    Write-Ok "本地编译安装完成: $(Join-Path $BinDir 'grok-zh.exe')"
}

$sourceRoot = Get-SourceRoot
if ($Mode -eq "desktop") {
    Write-Info "正在为 Grok Build 桌面客户端注入简体中文汉化..."
    $patchScript = Join-Path $sourceRoot "desktop-pack\patch_desktop.py"
    $runtimeJs = Join-Path $sourceRoot "desktop-pack\grok-build-zh.js"
    if ($AppDir) {
        python $patchScript --app-dir $AppDir --runtime-js $runtimeJs
    } else {
        python $patchScript --runtime-js $runtimeJs
    }
}
Install-LitePack $sourceRoot

if ($Mode -eq "full") {
    Install-PrebuiltBinary
} elseif ($Mode -eq "build") {
    Build-FromSource $sourceRoot
}

Write-Ok "安装完成！如使用了桌面端汉化，请完全退出并重启 Grok Build 客户端生效。"
