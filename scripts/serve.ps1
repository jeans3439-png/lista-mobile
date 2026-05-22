param(
  [int]$Port = 4173
)

$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Parse("127.0.0.1"), $Port)
$listener.Start()

Write-Host "Compra Clara em http://127.0.0.1:$Port/"

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css" = "text/css; charset=utf-8"
  ".js" = "text/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".webmanifest" = "application/manifest+json; charset=utf-8"
  ".svg" = "image/svg+xml"
  ".png" = "image/png"
}

function Write-Response {
  param(
    [System.Net.Sockets.NetworkStream]$Stream,
    [int]$StatusCode,
    [string]$StatusText,
    [string]$ContentType,
    [byte[]]$Body
  )

  $headers = "HTTP/1.1 $StatusCode $StatusText`r`nContent-Type: $ContentType`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
  $headerBytes = [Text.Encoding]::ASCII.GetBytes($headers)
  $Stream.Write($headerBytes, 0, $headerBytes.Length)
  $Stream.Write($Body, 0, $Body.Length)
}

while ($true) {
  $client = $listener.AcceptTcpClient()
  $stream = $client.GetStream()

  try {
    $reader = [System.IO.StreamReader]::new($stream, [Text.Encoding]::ASCII, $false, 1024, $true)
    $requestLine = $reader.ReadLine()

    while ($true) {
      $line = $reader.ReadLine()
      if ([string]::IsNullOrEmpty($line)) {
        break
      }
    }

    if ([string]::IsNullOrWhiteSpace($requestLine)) {
      $body = [Text.Encoding]::UTF8.GetBytes("Requisição inválida")
      Write-Response $stream 400 "Bad Request" "text/plain; charset=utf-8" $body
      continue
    }

    $parts = $requestLine.Split(" ")
    $requestPath = [Uri]::UnescapeDataString($parts[1].Split("?")[0].TrimStart("/"))
    if ([string]::IsNullOrWhiteSpace($requestPath)) {
      $requestPath = "index.html"
    }

    $safePath = $requestPath.Replace("/", [System.IO.Path]::DirectorySeparatorChar)
    $fullPath = [System.IO.Path]::GetFullPath((Join-Path $root $safePath))

    if (-not $fullPath.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
      $body = [Text.Encoding]::UTF8.GetBytes("Acesso negado")
      Write-Response $stream 403 "Forbidden" "text/plain; charset=utf-8" $body
      continue
    }

    if ([System.IO.Directory]::Exists($fullPath)) {
      $fullPath = Join-Path $fullPath "index.html"
    }

    if (-not [System.IO.File]::Exists($fullPath)) {
      $body = [Text.Encoding]::UTF8.GetBytes("Arquivo não encontrado")
      Write-Response $stream 404 "Not Found" "text/plain; charset=utf-8" $body
      continue
    }

    $bodyBytes = [System.IO.File]::ReadAllBytes($fullPath)
    $extension = [System.IO.Path]::GetExtension($fullPath)
    $contentType = $mimeTypes[$extension]
    if (-not $contentType) {
      $contentType = "application/octet-stream"
    }

    Write-Response $stream 200 "OK" $contentType $bodyBytes
  } catch {
    $body = [Text.Encoding]::UTF8.GetBytes("Erro interno")
    Write-Response $stream 500 "Internal Server Error" "text/plain; charset=utf-8" $body
  } finally {
    $stream.Close()
    $client.Close()
  }
}
