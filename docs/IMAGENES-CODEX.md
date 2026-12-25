# Imágenes para generar con Codex — ObraControl

> Objetivo: que ObraControl tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de bienvenida y de estados vacíos, y un catálogo propio (rubros de obra y
> tipos de obra), además de fotos de demostración (avance y comprobantes) para que las pantallas tengan contenido.

## Cómo usar este archivo

1. Cada prompt (bloque de código) se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes de hacer commit (un commit por imagen: «Imagen: <nombre>»).
5. El código pide las imágenes por nombre desde `src/ui/imagenes.ts` (catálogo central).

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en bolsas de cemento, cascos,
herramientas, camiones, carteles de obra ni facturas: todo es genérico con etiquetas lisas de color), sin rostros
realistas identificables, sin marcas de agua. El verde no debe ser el color dominante (es el de CrucePass y el de
«en presupuesto»). Alta definición, bordes limpios.
```

## 2. Concepto visual

**La obra en marcha y su presupuesto bajo control**: una obra de construcción en Bolivia (vivienda de ladrillo con
columnas de hormigón, andamios, una mezcladora, bolsas de cemento lisas) vista con luz de mañana limpia, y en primer
plano un **casco amarillo y una tablilla con un gráfico de barras y un check**, que representan el presupuesto contra
el gasto real. Las personas, si aparecen, son pequeñas, de espaldas o de perfil, con casco, sin rostros.

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#EAB308` | Amarillo obra: casco, tablilla, franjas, brillos |
| `secundario` | `#A16207` | Ocre profundo: sombras, inicio del degradado |
| `claro` | `#FDE047` | Brillos y reflejos |
| `suave` | `#FEF9C3` | Cielo claro, fondos suaves, discos de los íconos |
| `oscuro` | `#291A05` | Ocre noche: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `fondo` | `#F1F5F9` | Color al que se funden las curvas inferiores |
| acento frío | `#475569` | Hormigón, acero y herramientas (gris pizarra) |
| alerta | `#DC2626` | Solo en la flecha o el punto de «sobrecosto», nunca dominante |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en ObraControl |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: casco amarillo sobre una tablilla con gráfico de barras y check, arco ocre noche |
| `cabecera_login.png` | 841×535 | `cabeceras/cabecera-login.png` (obra de vivienda con andamio a la derecha) |
| `pie_login.png` | 841×255 | `cabeceras/pie-login.png` (ola ocre noche con siluetas de grúa y andamios) |
| `cabecera_estudiante.png` | 841×375 | `cabeceras/cabecera-inicio.png` |
| Ola verde en la esquina de las tarjetas | — | `decor/card-curve.png` (ola amarilla) |
| Ilustraciones de bienvenida y vacíos | — | `bienvenida/*`, `ilustraciones/*` y `vacios/*` |
| Catálogo propio | — | `categorias/*` (9 rubros) y `tipos/*` (4 tipos de obra) |
| Fotos de ejemplo | — | `demo/*` (fotos de avance y de comprobantes para los datos de demostración) |

**Diferencia con CrucePass:** las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el
código, así no hay faltas de ortografía generadas por la IA.

---

## 5. Marca

### 5.1 Ícono de la app — `marca/icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco
- **Uso:** `app.json` (`icon`), logo del login, del Inicio y del PDF.

```
Ícono de aplicación móvil para "ObraControl", una app de presupuesto contra gasto real de obras de construcción.
Estilo ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano y centrado,
un casco de obra amarillo #EAB308 brillante apoyado sobre una tablilla con clip que sostiene una hoja blanca con un
gráfico de tres barras ocre (sin números) y un check grueso; detrás asoman dos ladrillos y una regla metálica gris
pizarra #475569. Reflejos #FDE047.

Fondo del cuadrado: degradado diagonal de ocre noche #291A05 (abajo a la izquierda) a ocre profundo #A16207 (arriba a
la derecha), con un brillo suave arriba. Un arco grueso amarillo #EAB308 con un filo brillante recorre el borde
inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Iluminación de estudio suave desde arriba a la izquierda. Se tiene que entender a 48 px: el casco y la tablilla son lo
principal.
```

### 5.2 Primer plano del ícono adaptable (Android) — `marca/adaptive-icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** transparente
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage` con `backgroundColor: "#A16207"`.

```
El mismo símbolo del ícono de ObraControl: un casco de obra amarillo #EAB308 sobre una tablilla con una hoja con
gráfico de barras y check, con dos ladrillos y una regla metálica detrás, estilo 3D semirrealista brillante.

Fondo completamente transparente (PNG con canal alfa): sin cuadrado ni degradado. El símbolo centrado ocupa como máximo
el 60% central del lienzo (zona segura de Android), con margen parejo alrededor.
```

### 5.3 Pantalla de carga — `marca/splash.png`

- **Generación:** 1024×1536 · **Final:** 1284×2778 (se agranda el fondo; el logo queda centrado) · **Fondo:** opaco
- **Uso:** `app.json` → plugin `expo-splash-screen` (fondo `#A16207`).

```
Pantalla de carga vertical para la app móvil "ObraControl". Fondo en degradado vertical de ocre noche #291A05 (abajo)
a ocre profundo #A16207 (arriba), con ondas curvas muy sutiles y un brillo cálido en el centro.

En el centro exacto, el ícono de la app: un cuadrado redondeado con un casco amarillo sobre una tablilla con gráfico de
barras y check, estilo 3D brillante, con un halo de luz #FEF9C3 detrás. Debajo del ícono, espacio libre.

En el tercio inferior, la silueta muy tenue de una obra (andamios, una grúa torre, columnas) en un ocre más oscuro que
el fondo, y una línea curva fina amarilla #EAB308 que cruza de lado a lado.
```

### 5.4 Favicon (web) — `marca/favicon.png`

No se genera: se deriva del ícono (48×48) con Pillow.

### 5.5 Marca del PDF del reporte — `marca/pdf-marca.png`

- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** transparente
- **Uso:** encabezado del reporte semanal en PDF cuando la empresa no cargó su logo.

```
Franja decorativa horizontal muy ancha para el encabezado de un reporte de obra impreso o en PDF. Estilo vectorial
limpio y sobrio. A la izquierda, espacio libre para el logo y el nombre de la empresa. En la mitad derecha, ondas curvas
suaves que entran desde el borde derecho: una amarilla #EAB308, una ocre #A16207 con transparencia y una línea fina
ocre noche #291A05. Detrás de las ondas, el contorno lineal muy tenue de una grúa torre, un andamio y un casco en
#FEF9C3. Fondo completamente transparente. Debe verse bien impreso en blanco y negro.
```

---

## 6. Cabeceras

### 6.1 Cabecera del login — `cabeceras/cabecera-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×977 (proporción 841:535) · **Fondo:** opaco

```
Ilustración de cabecera horizontal para la pantalla de inicio de sesión de una app de control de presupuesto de obras,
estilo fotografía semirrealista muy pulida, como un render publicitario.

Mitad derecha: una vivienda de dos plantas en construcción, de ladrillo con columnas de hormigón, con un andamio
metálico, una mezcladora amarilla genérica, bolsas de cemento lisas sin etiquetas y una carretilla. En primer plano,
sobre un tablón, un casco amarillo #EAB308 y una tablilla con una hoja con gráfico de barras (sin números). Luz de
mañana con cielo despejado.

Mitad izquierda: casi vacía. Cielo claro en degradado de #FEF9C3 a blanco, con la silueta muy tenue de una grúa torre
al fondo. Esta zona queda reservada para el logo, el nombre y el eslogan: no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia blanca #FFFFFF que sube de izquierda a derecha y tapa la
base de la escena. Sobre el borde de la curva, una franja fina amarilla #EAB308 y otra ocre #A16207, con brillo, como
la cinta de color de CrucePass.
```

### 6.2 Pie del login — `cabeceras/pie-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×466 (proporción 841:255) · **Fondo:** opaco

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo gráfico vectorial pulido con volumen suave.
Arriba de la banda: color #F1F5F9 liso. Desde la izquierda nace una ola amplia que baja y llena la parte inferior con
un degradado de ocre noche #291A05 (abajo a la izquierda) a ocre profundo #A16207 (derecha). Sobre el borde superior de
la ola corren dos líneas curvas finas y brillantes: una amarilla #EAB308 y otra amarillo claro #FDE047. Dentro de la
ola, a la derecha, la silueta muy tenue y semitransparente de una grúa torre, andamios y un casco en amarillo claro al
20% de opacidad. En el centro de la zona oscura, un espacio liso y despejado. Proporción final muy panorámica
(aprox. 3,3:1): lo importante va en la franja central horizontal.
```

### 6.3 Cabecera de Inicio y de las secciones — `cabeceras/cabecera-inicio.png`

- **Generación:** 1536×1024 · **Final:** 1536×685 (proporción 841:375) · **Fondo:** opaco
- **Uso:** `EncabezadoApp` (todas las pantallas), detrás del saludo, el avatar y los botones redondos oscuros.

```
Banner horizontal para la cabecera de la pantalla principal de una app de control de presupuesto de obras, estilo
fotografía semirrealista muy pulida.

Lado derecho (40% del ancho): una obra de vivienda con columnas de hormigón y muros de ladrillo a media altura, un
andamio y una grúa pequeña; en primer plano, un casco amarillo sobre una pila de ladrillos y una tablilla con gráfico de
barras. Luz cálida suave de mañana.

Lado izquierdo y centro (60%): fondo amplio y limpio en degradado de ocre noche #291A05 (arriba a la izquierda) a ocre
profundo #A16207 hacia la derecha, sin objetos, para que quepan el saludo en blanco, el nombre y dos botones redondos
oscuros. Debe tener contraste suficiente con texto blanco.

Borde inferior: una curva suave y amplia en #F1F5F9 que sube levemente hacia la derecha, con una línea fina amarilla
#EAB308 encima.
```

### 6.4 Curva decorativa de las hojas — `decor/card-curve.png`

- **Generación:** 1536×1024 · **Final:** 1000×400 · **Fondo:** transparente

```
Elemento decorativo vectorial: una ola suave que entra desde la esquina inferior derecha y sube en curva hacia la
izquierda, ocupando el cuarto inferior derecho del lienzo. Degradado de amarillo #EAB308 (abajo a la derecha) a
amarillo claro #FDE047, con un borde superior brillante y una segunda ola más fina y transparente detrás. El resto del
lienzo completamente transparente (PNG con alfa). Estilo plano con volumen sutil, bordes nítidos.
```

---

## 7. Ilustraciones (800×500, fondo transparente)

```
Ilustración horizontal para una app de control de presupuesto de obras de construcción, estilo 3D suave de ícono,
fondo completamente transparente (PNG con alfa). Paleta estricta: amarillo obra #EAB308, ocre #A16207, amarillo claro
#FDE047, crema #FEF9C3, gris pizarra #475569 para hormigón y acero, ocre noche #291A05 para detalles. Composición
centrada con margen del 10%.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `ilustraciones/bienvenida-empresa.png` | Un casco amarillo sobre planos enrollados, una tablilla con check y una pequeña grúa de juguete. Uso: registro de una empresa nueva. |
| `ilustraciones/respaldo.png` | Una carpeta amarilla con planos y recibos entrando en una nube con una flecha y un escudo con check. Uso: respaldo. |
| `ilustraciones/pdf-reporte.png` | Una hoja de reporte con esquina doblada, una franja amarilla arriba, una barra de avance, una foto pequeña de una obra y un gráfico de barras, saliendo de una bandeja con flecha de compartir. Uso: reporte semanal y datos de la empresa. |
| `ilustraciones/avance-obra.png` | Una casa en construcción vista de lado con un andamio y una barra de progreso amarilla grande delante, con una cámara pequeña. Uso: registrar avance. |
| `ilustraciones/comprobante-foto.png` | Un teléfono con una nota de compra genérica en pantalla (renglones lisos, sin texto) y un marco de enfoque de cámara, con una bolsa de cemento lisa al lado. Uso: foto del comprobante. |

## 8. Estados vacíos (600×600, fondo transparente)

```
Ilustración de estado vacío para una app móvil de control de obras, estilo 3D suave de ícono, amigable y simple, que se
lea a 140 px. Fondo completamente transparente (PNG con alfa). Paleta estricta: amarillo #EAB308, ocre #A16207,
amarillo claro #FDE047, crema #FEF9C3, gris pizarra #475569 y ocre noche #291A05 solo en detalles. Composición centrada
con 12% de margen.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `vacios/vacio-obras.png` | Un terreno vacío con una estaca, una cinta de obra amarilla y un casco apoyado: todavía no hay obras. |
| `vacios/vacio-rubros.png` | Una tablilla con una lista vacía de renglones y un lápiz, con un ladrillo y un signo «+» suave. |
| `vacios/vacio-gastos.png` | Una carretilla vacía con un recibo enrollado y una moneda ocre. |
| `vacios/vacio-avances.png` | Una cámara amarilla sobre un trípode delante de un muro a medio levantar, con un reloj pequeño. |
| `vacios/vacio-busqueda.png` | Una lupa amarilla sobre un plano enrollado, sin resultados. |
| `vacios/vacio-avisos.png` | Un cono de obra tranquilo con una campanita y un check pequeño: no hay alertas. |
| `vacios/vacio-ayuda.png` | Un globo de chat amarillo con un signo de pregunta suave y un casco pequeño al lado. |
| `vacios/vacio-usuarios.png` | Un gafete de obra amarillo con la silueta de una persona con casco y un signo «+». |
| `vacios/vacio-reporte.png` | Un gráfico de barras vacío con una tablilla cerrada y una hoja de calendario. |
| `vacios/vacio-favoritos.png` | Una estrella amarilla grande sobre un casco, con un signo «+» suave. |
| `vacios/vacio-proveedores.png` | Un camión de materiales pequeño genérico, sin logos, con ladrillos y una bolsa de cemento lisa. |

## 9. Catálogo: rubros (400×400, fondo transparente)

```
Ícono de rubro para el presupuesto de una obra de construcción, estilo 3D suave brillante, como una familia de íconos
coherente: objetos agrupados sobre un disco crema #FEF9C3 con sombra suave. Todo es genérico, sin texto ni marcas.
Fondo completamente transparente (PNG con alfa) fuera del disco. Composición centrada con 10% de margen.

Rubro: {RUBRO}
```

| Archivo | Rubro |
|---|---|
| `categorias/obra_gruesa.png` | Obra gruesa: una columna de hormigón con fierros que asoman, una bolsa de cemento lisa y una pala. |
| `categorias/albanileria.png` | Albañilería: ladrillos apilados, una plancha de albañil y un balde con mezcla. |
| `categorias/electricidad.png` | Electricidad: un rollo de cable, un tomacorriente, un foco y un destornillador. |
| `categorias/plomeria.png` | Plomería: un codo y un tubo, una llave de paso y una llave inglesa. |
| `categorias/carpinteria.png` | Carpintería: tablas de madera, un serrucho y una puerta pequeña. |
| `categorias/pintura.png` | Pintura: una lata de pintura amarilla sin etiqueta, un rodillo y una brocha. |
| `categorias/acabados.png` | Acabados: baldosas de cerámica, una espátula dentada y una grifería brillante. |
| `categorias/mano_obra.png` | Mano de obra: un casco amarillo, guantes de trabajo y un metro de cinta. |
| `categorias/otros.png` | Otros: una caja de herramientas amarilla cerrada con una etiqueta en blanco. |

## 10. Tipos de obra (600×400, fondo transparente)

```
Ilustración pequeña de un tipo de obra de construcción, estilo 3D suave brillante, misma familia que los rubros,
sobre un disco crema #FEF9C3 con sombra suave. Sin texto ni marcas. Fondo completamente transparente fuera del disco.

Tipo: {TIPO}
```

| Archivo | Tipo |
|---|---|
| `tipos/vivienda.png` | Vivienda nueva: una casa de dos plantas en obra gruesa con un andamio. |
| `tipos/remodelacion.png` | Remodelación: una cocina con muebles a medio armar, baldosas nuevas y un rodillo. |
| `tipos/comercial.png` | Local comercial: un local con estructura metálica y una cortina metálica a medio subir. |
| `tipos/civil.png` | Obra civil: un muro perimetral largo con columnas y una pequeña mezcladora. |

## 11. Bienvenida de 3 pasos (800×800, fondo transparente, plantilla de la sección 7)

| Archivo | Escena |
|---|---|
| `bienvenida/bienvenida-presupuesto.png` | Una tablilla con una lista de rubros con barras de colores, un casco amarillo y una calculadora genérica sin números. Uso: paso 1, arma el presupuesto por rubro. |
| `bienvenida/bienvenida-gastos.png` | Un teléfono amarillo sacando una foto a una nota de compra genérica, con una bolsa de cemento lisa y monedas ocres. Uso: paso 2, registra cada gasto con su comprobante. |
| `bienvenida/bienvenida-reporte.png` | Un reporte con una barra de avance amarilla, una foto de una obra y una flecha de compartir hacia un teléfono. Uso: paso 3, informa al cliente cada semana. |

## 12. Fotos de demostración (fotografía, opaco)

```
Fotografía realista, como tomada con un teléfono en una obra de construcción en Bolivia, luz natural de día. Sin
personas reconocibles (si aparecen, de espaldas y lejos), sin texto legible, sin logos ni marcas en bolsas, cascos,
herramientas o vehículos. Encuadre horizontal.

Escena: {ESCENA}
```

| Archivo | Final | Escena |
|---|---|---|
| `demo/avance-1.png` | 960×720 | Excavación y cimientos de una casa con fierros de columnas que asoman. |
| `demo/avance-2.png` | 960×720 | Columnas de hormigón y muros de ladrillo de planta baja a la altura de la viga. |
| `demo/avance-3.png` | 960×720 | Losa de entrepiso recién vaciada, con puntales debajo. |
| `demo/avance-4.png` | 960×720 | Muros de ladrillo de planta alta terminados, andamio al costado. |
| `demo/comprobante-1.png` | 720×960 (vertical) | Una nota de venta de papel sobre una mesa de obra, con renglones y casillas a mano ilegibles (garabatos, sin letras ni números legibles). |
| `demo/comprobante-2.png` | 720×960 (vertical) | Un ticket de compra largo y arrugado sobre una bolsa de cemento lisa, impresión borrosa ilegible. |
| `demo/comprobante-3.png` | 720×960 (vertical) | Una factura doblada sobre un tablón, con un sello circular borroso y escritura ilegible. |

---

## Lista de control al recibir las imágenes

- [ ] Colores de la paleta (amarillo obra, ocre, crema y ocre noche), sin verde dominante.
- [ ] Sin texto, logos reales ni marcas de agua (revisar cascos, bolsas de cemento, camiones y comprobantes).
- [ ] Zonas libres despejadas (izquierda de las cabeceras, centro del pie).
- [ ] Las curvas inferiores terminan en `#F1F5F9` o en blanco, según la imagen.
- [ ] Los PNG transparentes tienen alfa real (sin cuadriculado ni fondo blanco); esquinas negras redondeadas → se rellenan.
- [ ] El casco del splash es igual al del ícono.
- [ ] Cada archivo pesa menos de 500 KB.
- [ ] Un commit por imagen («Imagen: <nombre>») y otro por cada cambio de código que la use.

## Inventario

**Estado (25/12/2026): las 48 imágenes son dibujadas, no de Codex.** Codex respondió, pero sin su herramienta de
imágenes, así que con autorización del usuario se dibujaron como ilustraciones vectoriales SVG (planas, con
degradados suaves, sombras y volumen, en la paleta amarillo obra y ocre de la sección 3, sin texto ni marcas) y se
convirtieron a PNG con resvg, con la medida final de cada sección (las cabeceras pasan de 841 px a 1536 px de ancho,
con la misma proporción) y transparencia real donde corresponde. Reemplazan a las provisionales de Pillow. Un commit
por imagen («Imagen: <nombre>»). El código no cambia: las pide por nombre desde `src/ui/imagenes.ts`.

| Carpeta | Archivos | Origen |
|---|---|---|
| `marca/` | icon, adaptive-icon, splash, favicon, pdf-marca | Dibujada: tablilla con gráfico y check, casco, ladrillos y regla; arco ocre noche |
| `cabeceras/` | cabecera-login, pie-login, cabecera-inicio | Dibujada: obra de ladrillo con andamio, mezcladora, bolsas de cemento, tablilla y casco |
| `decor/` | card-curve | Dibujada |
| `ilustraciones/` | bienvenida-empresa, respaldo, pdf-reporte, avance-obra, comprobante-foto | Dibujada |
| `bienvenida/` | bienvenida-presupuesto, bienvenida-gastos, bienvenida-reporte | Dibujada |
| `tipos/` | vivienda, remodelacion, comercial, civil | Dibujada |
| `vacios/` | 11 estados vacíos | Dibujada |
| `categorias/` | 9 rubros | Dibujada |
| `demo/` | avance-1 a 4, comprobante-1 a 3 | Dibujada como escena ilustrada (no es fotografía): etapas de la obra y notas de compra con garabatos ilegibles |

Cuando Codex vuelva a tener su herramienta de imágenes, se pueden regenerar con los prompts de este archivo en las
mismas rutas (en especial `demo/`, que pide fotografía).
