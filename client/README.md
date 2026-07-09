# Web Store

This is a multi-store administration dashboard for the NMHT2532 platform.

## 📚 Documentation

For detailed information about the tech stack, features, and setup instructions, please see the [Web Store Documentation](../../docs/webs/web-store.md).

## 🚀 Quick Start

1.  **Install dependencies:**

    ```bash
    npm install
    ```

2.  **Run the development server:**

    ```bash
    npm start
    ```

3.  **Open the application:**
    [http://localhost:4200](http://localhost:4200)

login page: https://i.pinimg.com/1200x/03/7b/c4/037bc426c0c4b4c711cc26c1388b3e54.jpg
main layout: https://i.pinimg.com/1200x/b0/27/1e/b0271e0582340c1579a95259d7545644.jpg

## 🗂️ Project Structure

```text
src/
├── app/
│   ├── core/                         # Singleton services, universal guards, and global state
│   │   ├── auth/                     # Authentication logic
│   │   └── state/                    # GLOBAL STATE (App-wide store)
│   │
│   ├── shared/                       # Reusable UI components, directives, and pipes
│   │   └── components/               # Dumb components used in multiple features
│   │
│   ├── features/                     # Business domains (Lazy-loaded routes)
│   │   ├── analytics/                
│   │   ├── dashboard/                
│   │   └── ...                       
│   │
│   ├── layout/                       # App layout shells
│   │   └── main-layout/              # Main layout containing router-outlet
│   │
│   ├── app.config.ts                 # Standalone application configuration
│   ├── app.routes.ts                 # Main routing configuration
│   └── app.component.ts              # Root component
```
