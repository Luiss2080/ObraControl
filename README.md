<div align="center">

<img src="docs/assets/logo.svg" alt="ObraControl" width="96" height="96"/>

# ObraControl

**Reporte semanal al dueño con fotos, avance y desvío del presupuesto.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[💡 Propuesta](#-propuesta) · [📱 Capturas](#-capturas) · [🚀 Características](#-características) · [📝 Cómo se usa](#-cómo-se-usa) · [🧰 Stack](#-stack) · [📂 Estructura](#-estructura) · [🔧 Configuración](#-configuración) · [🧪 Pruebas](#-pruebas) · [🤝 Contribuir](#-contribuir) · [📄 Licencia](#-licencia)

</div>

---

## 💡 Propuesta

Reporte semanal al dueño con fotos, avance y desvío del presupuesto.

**Para:** Constructoras y arquitectos · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 📱 Capturas

| Inicio | Formulario | Detalle |
|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="240" alt="Lista de registros de ObraControl"/> | <img src="docs/screenshots/nuevo.png" width="240" alt="Formulario para nueva obra"/> | <img src="docs/screenshots/detalle.png" width="240" alt="Detalle de un registro de ObraControl"/> |

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

## 🚀 Características

### Ya programado
- Lista y alta, pantalla de detalle y formularios: obras, rubros, gastos y cálculo de desvío con pruebas.
- Base de datos local SQLite y validaciones con pruebas.

### Planificado
- [ ] Editar y borrar registros
- [ ] Historial de gastos por rubro
- [ ] Foto del comprobante
- [ ] Avance de obra
- [ ] Reporte semanal en PDF
- [ ] Exportación CSV

## 📝 Cómo se usa

1. En **Inicio**, toca **Nueva obra** y completa el formulario.
2. Toca la obra en la lista para abrirla.
3. En el detalle se ve **gastado por rubro** y se agregan: rubros, gastos de un rubro.

### Datos que registra

**Obra**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Nombre de la obra | Texto | Sí |
| Presupuesto total (Bs) | Número mayor que cero | Sí |

**Rubros**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Nombre del rubro | Texto | Sí |
| Monto presupuestado (Bs) | Número mayor que cero | Sí |

**Gastos de un rubro**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Descripción del gasto | Texto | Sí |
| Monto (Bs) | Número mayor que cero | Sí |

### Reglas que aplica la app

- Cada rubro muestra gastado, presupuesto y porcentaje usado.
- Si el gasto supera el presupuesto del rubro, la línea aparece en rojo.
- Los datos se guardan solo en el dispositivo: no hay cuentas, servidor ni copia de seguridad.

## 🧰 Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

## 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (7 días)
3. Diferenciador (5 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md)

## 📂 Estructura

```
ObraControl/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## 🔧 Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/ObraControl.git
cd ObraControl
npm install
npx expo start
```

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
```

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
