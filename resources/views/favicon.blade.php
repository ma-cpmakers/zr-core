{{-- La favicon di Zeiras: nella testa del layout del frontend, @include('zr-core::favicon'). I tre file li pubblica il provider di
     zr-core in public/ (tag `zr-core-favicon` e `laravel-assets`); il colore del tema è un token del design system. Dalla voce 5646 anche
     il manifest della web app, che il pacchetto dà a /manifest.webmanifest. Nei test del frontend si ferma se in public/ manca un file. --}}
@php(\Zeiras\Core\Favicon::controllaNeiTest())
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="{{ \Zeiras\Core\Favicon::coloreDelTema() }}">
