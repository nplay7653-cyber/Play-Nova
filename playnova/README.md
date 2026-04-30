# StreamVault 🎬

Plataforma web para venta de cuentas de streaming (Netflix, HBO Max, Disney+, Crunchyroll) con panel de administración.

## 🚀 Deploy en Vercel (paso a paso)

### 1. Subir a GitHub

```bash
# En tu terminal:
git init
git add .
git commit -m "StreamVault inicial"

# Crear repo en github.com, luego:
git remote add origin https://github.com/TU_USUARIO/streamvault.git
git push -u origin main
```

### 2. Deploy en Vercel

1. Ve a **[vercel.com](https://vercel.com)** e inicia sesión con GitHub
2. Click en **"New Project"**
3. Selecciona el repo `streamvault`
4. Framework: **Next.js** (se detecta automático)
5. Click **"Deploy"** 🎉

### 3. Acceso al Admin

- URL: `tu-sitio.vercel.app/admin`
- Usuario: `admin`
- Contraseña: `sv2024admin`

> ⚠️ **Cambia la contraseña** en `src/lib/storage.js` antes de deployar

## 📱 WhatsApp

El número está en `src/app/page.js` — variable `WA_NUMBER`. Ya está configurado con tu número `+51 924606154`.

## 🛠️ Desarrollo local

```bash
npm install
npm run dev
# Abre http://localhost:3000
```

## 📋 Funcionalidades

### Landing page
- Diseño 3D con animaciones
- Listado de precios (Netflix, Crunchyroll, HBO Max, Disney+)
- Botón de WhatsApp flotante
- CTA para comprar por WhatsApp

### Panel Admin
- **Gestión de cuentas**: agregar, editar, eliminar
- **Campos**: servicio, plan, email, contraseña, perfil, PIN, cliente, WhatsApp del cliente
- **Vencimiento**: automático 30 días, editable
- **Alertas**: notificación a los 5 días (⚠️) y 2 días (🔴) antes de vencer
- **Renovación**: un click para extender 30 días más
- **WhatsApp directo**: enviar mensaje al cliente desde el panel
- **Estadísticas**: total, activos, por vencer, vencidos
- **Búsqueda y filtros**: por servicio y estado

## 📁 Estructura

```
streamvault/
├── src/
│   ├── app/
│   │   ├── page.js          # Landing page
│   │   ├── layout.js
│   │   ├── globals.css
│   │   └── admin/
│   │       ├── page.js      # Login admin
│   │       └── dashboard/
│   │           └── page.js  # Panel admin
│   └── lib/
│       └── storage.js       # Lógica de datos (localStorage)
├── package.json
├── next.config.js
└── README.md
```

## ⚙️ Personalización

### Cambiar credenciales admin
En `src/lib/storage.js`:
```js
export const ADMIN_CREDENTIALS = {
  user: 'admin',       // Cambia aquí
  pass: 'sv2024admin'  // Cambia aquí
}
```

### Agregar más servicios
En `src/app/admin/dashboard/page.js`, editar el array `SERVICES` y objeto `PLANS`.

### Cambiar número WhatsApp
En `src/app/page.js`:
```js
const WA_NUMBER = '51924606154' // Tu número
```
