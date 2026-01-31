# Dexto - Markdown to PDF Studio

**Dexto** is a high-performance, browser-based environment designed to transform raw Markdown into professional, print-ready PDF documents instantly. Built for developers, technical writers, and minimalists who demand pixel-perfect control over their documentation.

![Dexto Studio](https://placehold.co/1200x600/0e1217/FF9F43?text=DEXTO+STUDIO+PREVIEW)

---

## ⚡ Core Capabilities

### 🛠️ The Studio (Editor)
- **Live Split-View Editing**: What You See Is What You Get, updated in real-time as you type.
- **Visual Engines**: deeply curated themes for instant professional results.
  - **Modern**: Clean, sans-serif aesthetic for startups and tech specs.
  - **Formal**: Time-honored serif typography for academic and legal use.
  - **Mono**: High-contrast, code-centric layout for developer documentation.
  - **None**: Raw HTML output for complete custom control.
- **Advanced Customization**: 
  - **Custom CSS**: Inject per-version CSS overrides with real-time feedback.
  - **Schema Config**: JSON-based configuration for fine-grained control.

### 💾 Version Control & Cloud
- **Snapshots**: Save immutable versions of your work at any point. Safely experiment and rollback.
- **Cloud Sync**: Integrated **Supabase Authentication** (Google & Email) to persist your workspace across devices.
- **Project Library**: Manage multiple document streams with independent histories.

### 🚀 Production Ready
- **Smart Page Breaks**: Custom `--- ---` syntax to handle physical page flow control.
- **Export Options**: One-click generation of PDF, HTML, or raw Markdown.
- **Privacy First**: Local-first architecture option for anonymous users.

---

## 🏗️ Tech Stack

Dexto is engineered with a focus on performance and modern standards:

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router, Turbopack)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (Oxide engine)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Backend/Auth**: [Supabase](https://supabase.com/) (SSR Auth)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 🏃‍♂️ Local Development

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/dexto.git
   cd dexto
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment**:
   Create a `.env.local` file with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Launch the Studio**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to start building.

---

## 🎨 Visual System

Dexto uses a custom design system centered around **Brand Orange** (#FF9F43) and deep slate backgrounds, providing a high-contrast, focus-driven environment.

---

© 2026 Dexto Utilities. MIT License.
