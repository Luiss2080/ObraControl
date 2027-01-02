<div align="center">
  <img src="assets/images/marca/icon.png" width="96" alt="Logo de ObraControl" />
  <h1>ObraControl</h1>
  <p><b>Presupuesto contra gasto real, obra por obra.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="estado en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/NativeWind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind 4" />
  <img src="https://img.shields.io/badge/SQLite-local-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite local" />
  <img src="https://img.shields.io/github/actions/workflow/status/Luiss2080/ObraControl/ci.yml?branch=main&style=for-the-badge&label=CI" alt="Estado de CI" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/ObraControl?style=for-the-badge&color=0ea5e9" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**ObraControl** es una app móvil (Android, iOS y web) para constructoras y arquitectos: cada obra tiene su presupuesto por rubro, se cargan los gastos reales con la foto del comprobante, la app compara presupuesto contra real y avisa cuando un rubro se pasa, se registra el avance con fotos y cada semana se arma un reporte en PDF para el cliente. Funciona **sin conexión**: los datos quedan en el teléfono.

## 🎬 Vista rápida

<p align="center">
  <img src="docs/screenshots/tablet-obra.png" width="85%" alt="Detalle de la obra Casa Vargas con gasto real, avance, rubros con barras de presupuesto, gráfico de gasto y últimos movimientos" />
  <br><sub>Detalle de obra en formato ancho (app web de Expo): gasto real, avance, rubros y últimos movimientos.</sub>
</p>

> Capturas reales de la app web de Expo (`npm run web`) a 390 × 844 con factor de escala 2, con las cuentas y datos ficticios de desarrollo.

## 🧭 Funcionalidades

<table>
 <tr>
  <td align="center" valign="top"><b>Obras con avance y alertas</b><br><img src="docs/screenshots/obras.png" width="300" alt="Lista de obras con barra de presupuesto, avance y aviso de rubros con sobrecosto"></td>
  <td align="center" valign="top"><b>Detalle de obra</b><br><img src="docs/screenshots/05-obra.png" width="300" alt="Detalle de obra con gasto real, disponible, proyección al terminar y rubros"></td>
 </tr>
 <tr>
  <td align="center" valign="top"><b>Avance con fotos</b><br><img src="docs/screenshots/09-avances.png" width="300" alt="Línea de tiempo de avances de obra con porcentaje, nota y foto"></td>
  <td align="center" valign="top"><b>Reporte semanal</b><br><img src="docs/screenshots/11-reporte.png" width="300" alt="Reporte semanal de una obra con avance, gasto de la semana y botón para compartir PDF"></td>
 </tr>
 <tr>
  <td align="center" valign="top"><b>Estadísticas</b><br><img src="docs/screenshots/13-estadisticas.png" width="300" alt="Estadísticas con cifras de gasto y gráfico de gasto por mes"></td>
  <td align="center" valign="top"><b>Proveedores</b><br><img src="docs/screenshots/proveedores.png" width="300" alt="Proveedores ordenados por monto comprado con barras de proporción"></td>
 </tr>
</table>

### 📱 En el celular

<table>
 <tr>
  <td align="center" valign="top"><b>Ingreso</b><br><img src="docs/screenshots/movil-login.png" width="260" alt="Pantalla de ingreso con acceso rápido de prueba"></td>
  <td align="center" valign="top"><b>Gastos con comprobante</b><br><img src="docs/screenshots/movil-gastos.png" width="260" alt="Lista de gastos con filtros, total y foto del comprobante"></td>
  <td align="center" valign="top"><b>Tema oscuro</b><br><img src="docs/screenshots/movil-oscuro.png" width="260" alt="Pantalla de inicio en tema oscuro"></td>
 </tr>
</table>

```text
Obra y rubros → presupuesto → gastos con foto → alerta de desvío
   → avance con fotos → reporte semanal en PDF
```

## ✨ Características

| Función | Detalle |
|---|---|
| Obras | Cliente, tipo, fechas de inicio y entrega, umbral de alerta (80–95 %), estados, favoritas, buscador y filtros |
| Presupuesto por rubro | Rubros con categoría ilustrada, presupuesto, orden y desvío; rubros sugeridos al crear la obra |
| Gastos reales | Proveedor (con sugerencias), medio de pago, cantidad y foto del comprobante con cámara o galería; visor con zoom |
| Desvío y alertas | Niveles en presupuesto / cerca / sobrecosto, gasto adelantado al avance, proyección final, semana sin avance y entrega próxima; aviso inmediato al guardar |
| Avance de obra | Porcentaje general o por rubro, nota y hasta 6 fotos; línea de tiempo |
| Reporte para el cliente | Vista previa semanal y PDF con logo, avance, fotos y desvío por rubro |
| Exportación | CSV por obra o de todas, con fila de total |
| Más | Estadísticas con gráficos, proveedores, historial de gastos, equipo (capataces), preferencias, respaldo, ayuda, reclamos |

### Reglas que aplica la app

| Regla | Dónde se prueba |
|---|---|
| RP-01 Editar un gasto recalcula el desvío | `src/db/__tests__/obra.test.ts` |
| RP-02 Borrar el gasto borra su foto | `src/db/__tests__/obra.test.ts` |
| RP-03 El porcentaje va de 0 a 100 | `src/lib/__tests__/obra.test.ts` |
| RP-04 Sin avances en la semana se indica | `src/db/__tests__/obra.test.ts` |
| RP-05 Se escapan comas y comillas; el CSV suma igual que la app | `src/lib/__tests__/csv.test.ts`, `src/db/__tests__/obra.test.ts` |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas y migraciones<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

- `app/`: pantallas con Expo Router; las de administración se protegen por rol en `app/_layout.tsx`.
- `src/db/`: SQLite con migraciones en cola; una base por empresa y otra de cuentas.
- `src/lib/`: reglas puras (desvío, validaciones, reporte, avisos, CSV, PDF) con pruebas.
- `src/components/`: componentes de la fórmula CrucePass (`ui/`) y de obra (`obra/`).
- `src/ui/`: paleta claro/oscuro, preferencias, notificaciones y catálogo de imágenes.

<details>
<summary>Módulos principales</summary>

| Módulo | Ubicación | Responsabilidad |
|---|---|---|
| Pantallas | `app/` | Rutas con Expo Router: obras, gastos, avances, reporte, estadísticas, proveedores, ajustes y administración |
| Base de datos | `src/db/` | Esquema, migraciones, consultas de obras, rubros, gastos, avances y reportes; datos demo |
| Reglas | `src/lib/` | Desvío, validaciones, avisos, CSV y PDF, con pruebas |
| Componentes | `src/components/` | `ui/`, `obra/` e `inicio/` |
| Tema y catálogo | `src/ui/`, `src/theme.ts` | Paleta claro/oscuro, preferencias e imágenes |
| Autenticación | `src/auth.tsx` | Sesión local por rol |

</details>

<details>
<summary>Estructura de carpetas</summary>

```text
ObraControl/
├── app/          # pantallas (Expo Router)
├── src/
│   ├── components/   # ui, obra, inicio
│   ├── db/           # SQLite, migraciones, consultas
│   ├── lib/          # reglas puras
│   └── ui/           # tema, preferencias
├── assets/       # imágenes y marca
└── docs/         # documentación y capturas
```

</details>

Detalle: [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) · [docs/PLAN-CRUCEPASS.md](docs/PLAN-CRUCEPASS.md) · [docs/AUDITORIA.md](docs/AUDITORIA.md)

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/ObraControl.git
   cd ObraControl
   npm install
   ```
2. Levanta la app y escanea el código QR con Expo Go. La base local se crea sola en el primer arranque.
   ```bash
   npx expo start
   ```
3. O mírala en el navegador.
   ```bash
   npm run web    # http://localhost:8097
   ```

Cuentas de prueba (solo en desarrollo): [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
npm run lint
```

Última ejecución: **53 pruebas en 15 suites** pasan con Jest, y `tsc --noEmit` y `expo lint` terminan sin errores.

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo (SQLite): no hay servidor ni cuentas en la nube.
- Las contraseñas locales se guardan con sal y hash. Protegen la entrada a la app, pero no reemplazan el bloqueo del teléfono.
- El respaldo se hace a mano: si se pierde el teléfono sin haber guardado uno, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).
- Las pantallas de administración se protegen por rol.

## 🚧 Lo que todavía no existe

- Imágenes definitivas (las actuales son provisionales).
- Prueba en un teléfono Android real y APK.
- Las fotos no viajan dentro del respaldo (solo su referencia).
- Sincronización en la nube.

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un pull request. Para errores o ideas abre un [issue](../../issues/new); los problemas de seguridad se informan según la [política de seguridad](SECURITY.md). Ayuda en [SUPPORT.md](SUPPORT.md) y cambios en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · ObraControl</sub>
</div>
