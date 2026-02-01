# Dox2 - Markdown to PDF Studio

Dox2 is a high-performance, browser-based environment designed to transform raw Markdown into professional, print-ready PDF documents instantly. It is built for developers, technical writers, and minimalists who demand pixel-perfect control over their documentation.

## Core Capabilities

### The Studio Editor
*   **Live Split-View Editing**: What You See Is What You Get, updated in real-time as you type.
*   **Visual Engines**: Deeply curated themes for instant professional results.
    *   **Modern**: Clean, sans-serif aesthetic for startups and tech specs.
    *   **Formal**: Time-honored serif typography for academic and legal use.
    *   **Mono**: High-contrast, code-centric layout for developer documentation.
*   **Advanced Customization**:
    *   **Custom CSS**: Inject per-version CSS overrides with real-time feedback.
    *   **Schema Config**: JSON-based configuration for fine-grained control.

### Smart Page Control
Dox2 includes intelligent handling for physical page layouts, ensuring your content breaks exactly where you intend.

*   **Manual Page Breaks**: Use the visual page break tool or syntax to force content to a new sheet.
*   **True Paged Preview**: The preview engine simulates physical paper sheets (A4, Letter, etc.) with accurate margins.

### Version Control & Cloud
*   **Snapshots**: Save immutable versions of your work at any point. Safely experiment and rollback.
*   **Cloud Sync**: Integrated Supabase Authentication to persist your workspace across devices.
*   **Project Library**: Manage multiple document streams with independent histories.

### Production Ready
*   **Export Options**: One-click generation of PDF, HTML, or raw Markdown.
*   **Performance**: Local-first architecture ensures typing latency is near zero.

## Tech Stack

Dox2 is engineered with a focus on performance and modern standards:

*   **Framework**: Next.js 15 (App Router, Turbopack)
*   **Styling**: Tailwind CSS
*   **State Management**: Zustand
*   **Backend/Auth**: Supabase
*   **Icons**: Lucide React

## Local Development

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/dox2.git
    cd dox2
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    Create a `.env.local` file with your Supabase credentials:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Launch the Studio**:
    ```bash
    npm run dev
    ```
    Open http://localhost:3000 to start building.

## License

© 2026 Dox2. MIT License.
