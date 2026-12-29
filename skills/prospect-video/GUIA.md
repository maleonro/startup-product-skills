# Guía rápida: un video para un cliente, sin programar

Vas a hacer un video de un minuto para **una** persona, con su nombre, su rubro y tu marca. Vos le
hablás a Claude. Claude hace el resto y te muestra cada paso antes de gastar.

[Mirá el ejemplo](examples/story-example.mp4). La empresa, la persona y el producto son inventados.

## Qué necesitás

| Qué | Para qué | Cuánto cuesta |
|---|---|---|
| [Claude Code](https://claude.com/claude-code) | Hacer el video | Tu plan de Claude |
| [Node](https://nodejs.org), el botón "LTS" | Que el video se arme en tu computadora | Gratis |
| [ElevenLabs](https://elevenlabs.io/pricing), plan Starter o mayor | Clonar una voz y usarla en ventas | Desde US$ 6 por mes |
| [Remotion](https://www.remotion.dev/docs/license) | El programa que dibuja el video | Gratis hasta 3 personas en la empresa. Si son más: US$ 25 por mes por cada persona que hace videos |

Leímos los precios el 29 de diciembre de 2026. Miralos de nuevo antes de pagar.
Un video usa unos 700 caracteres de voz. El plan Starter incluye 30.000 créditos por mes.
**Para la vista previa no necesitás ElevenLabs.**

## La primera vez

Abrí Claude Code y pegale esto:

> Instalá este skill: `npx skills add maleonro/startup-product-skills --skill prospect-video -g -a claude-code -y`. Después leé su SKILL.md y su GUIA.md, y prepará la carpeta de trabajo. Yo no programo: hacelo vos, explicame en palabras simples y preguntame de a una cosa. Para terminar, haceme la vista previa del ejemplo y abrímela.

Si Claude dice que falta Node, instalalo desde el link de arriba y decile "ya está".

## Cada video

Pegale esto, con tus datos:

> Usá el skill prospect-video, modo C (video con historia). Vendemos **[qué hace tu producto, en una frase]**. Nuestra web es **[link]**. El video es para **[nombre]**, **[cargo]** de **[empresa y su web]**, en **[país]**. Lo escribe por chat **[quién]**. Primero contame la historia en seis líneas. Cuando te diga que sí, haceme la vista previa sin voz.

1. **Historia.** Claude te la cuenta en seis líneas. Cambiá lo que no suene a ese cliente.
2. **Vista previa, gratis.** Sin voz. Abajo dice lo que va a decir la voz.
3. **Voz.** Claude te dice cuántos caracteres va a usar y espera tu sí.
4. **Video final.** Miralo entero, con sonido, antes de mandarlo. Claude nunca lo manda.

## La voz

En ElevenLabs, cloná la voz de quien escribe el chat, **con su permiso**. Después decile a Claude:
"abrime el archivo de claves". Pegá ahí tu clave y guardalo. **Nunca pegues la clave en el chat.**

¿Todavía no tenés una voz clonada? Pedile: "mostrame voces latinas para escuchar". Elegís una y listo.

## Tu saludo (opcional, y es lo que más lo hace humano)

Grabate 5 segundos con el celular **acostado**, a la altura de los ojos, frente a una ventana, con
fondo liso y sin ruido. Mirá a la cámara: "Hola, Marina. Te hice un video corto sobre tu mostrador".
Después 3 segundos más sin hablar, saludando con la mano. Pasale los dos archivos a Claude y decile
cuál es el saludo y cuál la despedida. Siempre una persona real que dijo que sí. Nunca una cara hecha con IA.

## Cómo pedir cambios

Decilo como se lo dirías a una persona, con el segundo:

- "En el segundo 24 no llego a leer la respuesta."
- "Nadie dice 'depósito' en México, dicen 'bodega'."
- "Usá nuestro azul, #1746C9, y nuestro logo", y pasale el archivo.
- "La mascota es nuestra", y pasale el dibujo sin fondo.
- "Mi producto le escribe al cliente final, no al empleado: usá la escena del teléfono."
- "Tiene que parecer una clínica." Hay local, depósito, oficina, clínica, casa y ruta. Si no está tu rubro, pasale un dibujo sin fondo.
- "Falta lo que ve el jefe: poné el panel con cada equipo y qué hacer."
- "La cuenta es de entregas (o de horas), no de personas."
- "La cuenta es muy chica para una empresa así."

Cambiar colores, dibujos o tiempos no cuesta. Solo se vuelve a grabar la frase que cambia.

## Antes de mandarlo

- ¿Cada número y cada frase del cliente es real, y sabés de dónde salió?
- ¿El cartel "Ejemplo inventado" ya no está?
- ¿Lo vio alguien sin sonido y entendió qué hace tu producto?
- ¿La pregunta del final se contesta con una palabra?
