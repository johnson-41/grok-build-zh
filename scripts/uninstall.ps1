#Requires -Version 5.1
<#
.SYNOPSIS
    grok-build-zh 安全卸载脚本 (Windows PowerShell)
#>

param(
    [string]$GrokHome = $(if ($env:GROK_HOME) { $env:GROK_HOME } else { Join-Path $HOME ".grok" }),
    [string]$BinDir = $(Join-Path $env:LOCALAPPDATA "grok-build-zh\bin")
)

$ErrorActionPreference = "Stop"
Write-Host "[grok-build-zh] 开始安全卸载..." -ForegroundColor Cyan

$exe = Join-Path $BinDir "grok-zh.exe"
if (Test-Path $exe) {
    Remove-Item -Force $exe
    Write-Host "[完成] 已移除: $exe" -ForegroundColor Green
}

foreach ($skill in @("zh-review", "zh-explain", "zh-commit", "zh-plan")) {
    $skillPath = Join-Path $GrokHome "skills\$skill"
    if (Test-Path $skillPath) {
        Remove-Item -Recurse -Force $skillPath
        Write-Host "[完成] 已移除中文技能: $skillPath" -ForegroundColor Green
    }
}

Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path $GrokHome "config.zh-CN.toml")
Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path $GrokHome "CHEATSHEET.zh-CN.md")

$agentsFile = Join-Path $GrokHome "AGENTS.md"
if (Test-Path $agentsFile) {
    $content = Get-Content -Raw -Encoding UTF8 $agentsFile
    $cleaned = ([regex]::Replace($content, "(?s)\r?\n*<!-- grok-build-zh:start -->.*?<!-- grok-build-zh:end -->\r?\n*", "`n")).Trim()
    if ($cleaned.Length -gt 0) {
        Set-Content -Encoding UTF8 -Path $agentsFile -Value ($cleaned + "`n")
        Write-Host "[完成] 已从 $agentsFile 移除中文规范区块，保留了您的其余规则。" -ForegroundColor Green
    } else {
        Remove-Item -Force $agentsFile
        Write-Host "[完成] 已清理空的 $agentsFile。" -ForegroundColor Green
    }
}

Write-Host "[完成] grok-build-zh 卸载完毕。官方 grok、登录凭证与 config.toml 均未受影响。" -ForegroundColor Green
