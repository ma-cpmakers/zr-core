{{-- La pagina d'errore minima di Zeiras (voce #4716): il segno, il titolo, una frase, un pulsante. Autonoma: il CSS in linea in
     un solo <style> (resources/errori/pagina.css, generato dai token: la CSP di questa risposta ne porta l'hash), i due segni del
     design system in linea, niente script, niente attributi style, nessun file chiesto. I dati li prepara PaginaMinima. --}}
<!DOCTYPE html>
<html lang="{{ $lingua }}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{{ $titolo }}</title>
<style>{!! $css !!}</style>
</head>
<body>
<main class="zr-errore">
<span class="zr-errore-segno">{!! $segnoChiaro !!}{!! $segnoScuro !!}</span>
<h1 class="zr-errore-titolo">{{ $titolo }}</h1>
<p class="zr-errore-testo">{{ $testo }}</p>
<a class="zr-errore-azione" href="{{ $indirizzo }}">{{ $azione }}</a>
</main>
</body>
</html>
