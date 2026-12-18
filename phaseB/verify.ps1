$ErrorActionPreference="Stop"
$baseline=Import-Csv phaseB/baseline.csv
foreach($file in $baseline){if((Get-FileHash -LiteralPath $file.Path).Hash -ne $file.Hash){throw $file.Path}}
"SHA256 $($baseline.Count) unchanged" | Tee-Object out/phaseB/integrity.txt
node_modules/.bin/tsc -p phaseB
if($LASTEXITCODE -ne 0){throw 'TypeScript'}
'TypeScript OK' | Tee-Object -Append out/phaseB/integrity.txt
