# InvoiceFlow - Professional Invoice Generator

## Overview

InvoiceFlow is a professional invoice generation web application that allows users to create, preview, and manage invoices with custom branding. The application features a clean, modern interface inspired by SaaS tools like Stripe Invoicing and FreshBooks, with real-time preview capabilities and form validation.

The application is built as a full-stack TypeScript solution with a React frontend and Express backend, using PostgreSQL for data persistence through Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server, providing fast hot module replacement
- **Wouter** for lightweight client-side routing
- File-based organization with separation between pages, components, and utilities

**UI Component System**
- **shadcn/ui** component library (New York style variant) built on Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- Design system following professional SaaS aesthetics with emphasis on clarity and trust
- Custom color scheme using HSL values for theme consistency
- Typography using Inter font family for professional readability

**State Management & Data Fetching**
- **TanStack Query (React Query)** for server state management with automatic caching and refetching
- **React Hook Form** with Zod schema validation for form state management
- Custom query client configured with credential-based requests and consistent error handling

**Form Layout Strategy**
- Two-column responsive layout (desktop: form left, preview right; mobile: stacked)
- Live preview component that updates as users fill the form
- Image upload with preview for custom company logos
- Date pickers using date-fns for date manipulation and formatting

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript for type-safe API development
- Middleware chain including JSON parsing, URL encoding, and request logging
- Custom request logging capturing method, path, status, duration, and response preview

**API Design**
- RESTful API structure with `/api` prefix
- Endpoints for invoice CRUD operations and invoice number generation
- File upload handling using Multer with validation for image types and size limits (5MB max)
- Static file serving for uploaded assets via `/uploads` route

**Development Environment**
- Dual-mode operation: development (Vite middleware integration) and production (static file serving)
- Replit-specific plugins for enhanced development experience (error overlay, cartographer, dev banner)
- Hot module replacement in development with automatic rebuild capabilities

### Data Storage

**Database**
- **PostgreSQL** as the primary relational database
- **Neon Serverless** driver (@neondatabase/serverless) for serverless-optimized PostgreSQL connections
- Connection via DATABASE_URL environment variable

**ORM Layer**
- **Drizzle ORM** for type-safe database queries and migrations
- Schema-first approach with TypeScript type inference
- Migration management through drizzle-kit

**Schema Design**
- **Invoices table** with fields for:
  - Auto-generated UUID primary keys
  - Invoice metadata (number, payment terms, dates, currency)
  - Optional logo URL for branding
  - Timestamp tracking for creation
- **Users table** for future authentication (username/password based)
- Schema validation using Zod through drizzle-zod integration

**Data Access Pattern**
- Storage abstraction interface (IStorage) defining data access methods
- In-memory storage implementation (MemStorage) for development/testing
- Prepared for database-backed implementation swap without API changes
- Sequential invoice number generation with automatic incrementing

### External Dependencies

**UI & Styling**
- Radix UI component primitives (accordion, dialog, select, popover, etc.)
- Tailwind CSS with PostCSS for style processing
- Lucide React for consistent iconography
- Google Fonts (Inter) for typography

**Form Management**
- React Hook Form for form state and validation
- @hookform/resolvers for Zod schema integration
- date-fns for date manipulation and formatting

**Database & ORM**
- Neon Serverless PostgreSQL driver
- Drizzle ORM with Drizzle Kit for migrations
- drizzle-zod for schema-to-Zod validation conversion

**File Handling**
- Multer for multipart/form-data file uploads
- File system storage with custom naming (timestamp-based)
- Image validation (JPEG, PNG, GIF, WebP)

**Development Tools**
- TSX for TypeScript execution in development
- ESBuild for production bundling
- Replit-specific development plugins (vite-plugin-runtime-error-modal, cartographer, dev-banner)

**Type Safety**
- Zod for runtime schema validation
- TypeScript strict mode enabled across client, server, and shared code
- Shared types between frontend and backend via @shared path alias