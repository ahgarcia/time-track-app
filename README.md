# TimeTrack — Control de Horario Laboral

Aplicación web de control horario laboral con registro de jornadas, pausas, historial y reportes.

## Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Estilos:** Tailwind CSS
- **Auth / DB:** Supabase (PostgreSQL + RLS)
- **Estado:** React Context + TanStack Query
- **Forms:** React Hook Form + Zod
- **Charts:** Recharts
- **Routing:** React Router DOM v6

## Funcionalidades

- Registro de entrada y salida con timer en tiempo real
- Pausas tipadas (comida, descanso, otra)
- Historial mensual con calendario interactivo
- Entrada manual de jornadas con notas
- Reportes semanales y mensuales con gráficos
- Objetivo de horas diario configurable con barra de progreso
- Tema claro / oscuro
- Exportación a CSV

## Configuración local

### 1. Clona el repositorio

```bash
git clone https://github.com/tu-usuario/tu-repo.git
cd tu-repo
```

### 2. Instala dependencias

```bash
npm install
```

### 3. Configura las variables de entorno

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de Supabase (Settings → API):

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_publica_anon
```

### 4. Inicializa la base de datos

Ejecuta el contenido de `supabase-schema.sql` en el **SQL Editor** de tu proyecto Supabase.

### 5. Arranca el servidor de desarrollo

```bash
npm run dev
```

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run preview` | Preview del build |

## Despliegue

El build genera archivos estáticos en `dist/`. Compatible con Vercel, Netlify y Cloudflare Pages.

En Vercel: importa el repo y configura las variables de entorno (`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`) desde el panel de proyecto.
