$ErrorActionPreference = "Stop"

$proj = "C:\Users\efeme\.gemini\antigravity\scratch\readerpro-ultra"
$sdk = "$proj\.sdk"
$bt = "$sdk\build-tools\35.0.0"
$androidJar = "$sdk\platforms\android-35\android.jar"
$jdk = "C:\Program Files\Eclipse Adoptium\jdk-21.0.12.101-hotspot\bin"
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.12.101-hotspot"
$env:PATH = "$jdk;$env:PATH"

Set-Location $proj

Write-Output "[1/6] Bundling web app into single offline HTML..."
node build.mjs

Write-Output "[2/6] Generating launcher icons..."
python make_icons.py

$build = "$proj\build_out"
if (Test-Path $build) { Remove-Item -Recurse -Force $build }
New-Item -ItemType Directory -Force -Path "$build\res_compiled", "$build\gen", "$build\classes", "$build\dex" | Out-Null

Write-Output "[3/6] Compiling Android resources with aapt2..."
& "$bt\aapt2.exe" compile --dir "$proj\android\res" -o "$build\res_compiled\resources.zip"
& "$bt\aapt2.exe" link `
  -o "$build\base.apk" `
  -I $androidJar `
  --manifest "$proj\android\AndroidManifest.xml" `
  -A "$proj\android\assets" `
  --java "$build\gen" `
  --min-sdk-version 24 `
  --target-sdk-version 35 `
  --version-code 2 `
  --version-name "2.0.0" `
  "$build\res_compiled\resources.zip"

Write-Output "[4/6] Compiling MainActivity.java and dexing with d8..."
$javaFiles = @(
  "$proj\android\src\com\readerpro\ultra\MainActivity.java"
) + (Get-ChildItem "$build\gen" -Recurse -Filter "*.java" | Select-Object -ExpandProperty FullName)

& "$jdk\javac.exe" -source 11 -target 11 -encoding UTF-8 -classpath $androidJar -d "$build\classes" $javaFiles

$classFiles = Get-ChildItem "$build\classes" -Recurse -Filter "*.class" | Select-Object -ExpandProperty FullName
& "$bt\d8.bat" --min-api 24 --lib $androidJar --output "$build\dex" $classFiles

Write-Output "[5/6] Packaging classes.dex and aligning APK..."
# Add classes.dex into base.apk using Java jar tool
Copy-Item "$build\base.apk" "$build\unsigned.apk"
Push-Location "$build\dex"
& "$jdk\jar.exe" uf "$build\unsigned.apk" "classes.dex"
Pop-Location

& "$bt\zipalign.exe" -f -p 4 "$build\unsigned.apk" "$build\aligned.apk"

Write-Output "[6/6] Signing APK (v1+v2+v3)..."
$ks = "$proj\readerpro_release.jks"
if (-not (Test-Path $ks)) {
  & "$jdk\keytool.exe" -genkeypair -v `
    -keystore $ks `
    -alias readerpro `
    -keyalg RSA -keysize 2048 -validity 10000 `
    -storepass readerpro2026 -keypass readerpro2026 `
    -dname "CN=ReaderPro Ultra, OU=Studio, O=ReaderPro, L=Istanbul, C=TR" | Out-Null
}

$finalApk = "$proj\dist\ReaderPro_Ultra_v2.0.apk"
& "$bt\apksigner.bat" sign `
  --ks $ks `
  --ks-key-alias readerpro `
  --ks-pass pass:readerpro2026 `
  --key-pass pass:readerpro2026 `
  --v1-signing-enabled true `
  --v2-signing-enabled true `
  --v3-signing-enabled true `
  --out $finalApk `
  "$build\aligned.apk"

Write-Output "=== VERIFYING FINAL APK ==="
& "$bt\apksigner.bat" verify --verbose $finalApk
& "$bt\aapt2.exe" dump badging $finalApk | Select-Object -First 20
$sizeKb = [Math]::Round((Get-Item $finalApk).Length / 1KB, 1)
Write-Output "APK_SUCCESS: $finalApk ($sizeKb KB)"
