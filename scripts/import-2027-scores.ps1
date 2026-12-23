<#
.SYNOPSIS
  Converts an exported 2027 Duffs Live Scoring JSON scorebook into a ready-to-paste
  event entry for site/data/history-data.js.

.EXAMPLE
  .\scripts\import-2027-scores.ps1 -InputJson .\duffs-2027-duffs2027.json
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$InputJson,

  [string]$OutputJson = ".\2027-history-entry.json",
  [string]$BoobyPrize = "TBD (Courtesy of El Zar del Premio al Bobo, Kurt Bonham)"
)

$ErrorActionPreference = 'Stop'
if (-not (Test-Path $InputJson)) {
  throw "Input JSON file not found: $InputJson"
}

$raw = Get-Content -Path $InputJson -Raw | ConvertFrom-Json
$lowlandsPar = @(4,4,4,4,4,4,3,4,4, 4,5,3,4,3,4,4,4,5)
$highlandsPar = @(4,4,4,3,4,4,4,3,5, 4,3,4,4,5,4,3,4,5)
$redwingPar = @(4,4,4,3,5,3,4,4,4, 4,3,5,4,3,4,4,4,5)

function Convert-CourseScores($scoreMap, $pars) {
  $out = @{}
  if (-not $scoreMap) { return $out }
  foreach ($prop in $scoreMap.PSObject.Properties) {
    $name = $prop.Name
    $holes = @($prop.Value)
    $arr = @()
    $sum = 0; $played = 0; $putts = 0; $lost = 0
    for ($i = 0; $i -lt 18; $i++) {
      $entry = if ($i -lt $holes.Count) { $holes[$i] } else { $null }
      if ($entry -and $null -ne $entry.strokes) {
        $s = [int]$entry.strokes
        $arr += $s
        $sum += $s
        $played++
        $putts += [int]($entry.putts)
        $lost += [int]($entry.lost)
      } else {
        $arr += $null
      }
    }
    $out[$name] = [ordered]@{
      gross = $sum
      holesPlayed = $played
      putts = $putts
      lost = $lost
      scores = $arr
    }
  }
  return $out
}

$r1Map = Convert-CourseScores $raw.scores.lowlands $lowlandsPar
$r2Map = Convert-CourseScores $raw.scores.highlands $highlandsPar
$exMap = Convert-CourseScores $raw.scores.redwing $redwingPar

$allNames = ($r1Map.Keys + $r2Map.Keys) | Sort-Object -Unique
$players = @()
foreach ($name in $allNames) {
  $r1 = $r1Map[$name]
  $r2 = $r2Map[$name]
  $h1 = if ($r1) { $r1.holesPlayed } else { 0 }
  $h2 = if ($r2) { $r2.holesPlayed } else { 0 }
  $totHoles = $h1 + $h2
  if ($totHoles -eq 0) { continue }
  $g1 = if ($r1) { $r1.gross } else { $null }
  $g2 = if ($r2) { $r2.gross } else { $null }
  $gross = (if ($r1) { $r1.gross } else { 0 }) + (if ($r2) { $r2.gross } else { 0 })
  $players += [ordered]@{
    name = $name
    gross = $gross
    holesPlayed = $totHoles
    complete = ($totHoles -eq 36)
    rounds = @(
      [ordered]@{ course = "The Lowlands"; gross = $g1; scores = if ($r1) { $r1.scores } else { @($null)*18 } },
      [ordered]@{ course = "The Highlands"; gross = $g2; scores = if ($r2) { $r2.scores } else { @($null)*18 } }
    )
    putts = (if ($r1) { $r1.putts } else { 0 }) + (if ($r2) { $r2.putts } else { 0 })
    lostBalls = (if ($r1) { $r1.lost } else { 0 }) + (if ($r2) { $r2.lost } else { 0 })
  }
}

$completePlayers = @($players | Where-Object { $_.complete } | Sort-Object -Property gross -Descending)
$lord = if ($completePlayers.Count) { $completePlayers[0] } else { $null }
$low = if ($completePlayers.Count) { $completePlayers[-1] } else { $null }

$eventObj = [ordered]@{
  year = 2027
  edition = "6th Annual"
  date = "May 24, 2027"
  venue = "Mississippi National Golf Links · Red Wing, MN"
  lord = if ($lord) { [ordered]@{ name = $lord.name; score = $lord.gross } } else { $null }
  lowGross = if ($low) { [ordered]@{ name = $low.name; score = $low.gross } } else { $null }
  boobyPrize = $BoobyPrize
  players = @($players | Sort-Object -Property gross -Descending)
  exhibition = [ordered]@{
    venue = "Red Wing Golf Course (Separate Exhibition Round)"
    players = @($exMap.Keys | Sort-Object { $exMap[$_].gross } | ForEach-Object {
      [ordered]@{
        name = $_
        gross = $exMap[$_].gross
        holesPlayed = $exMap[$_].holesPlayed
        scores = $exMap[$_].scores
      }
    })
  }
}

$eventObj | ConvertTo-Json -Depth 8 | Set-Content -Path $OutputJson -Encoding UTF8
Write-Host "Wrote 2027 History Scorebook entry to $OutputJson"
if ($lord) { Write-Host "  Lord of the Duffs: $($lord.name) ($($lord.gross))" }
if ($low)  { Write-Host "  Low Gross:         $($low.name) ($($low.gross))" }
Write-Host "  Main Event Players: $($players.Count) | Exhibition Players: $($exMap.Count)"
