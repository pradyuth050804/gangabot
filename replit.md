# Replit.md

## Overview

This is a full-stack web application built as an educational chatbot focused on the Ganga river and environmental conservation. The application features "Chacha Chaudhary," a wise mascot character who educates children about river conservation, water pollution, and the Namami Gange Programme. The system uses a modern React frontend with a Node.js/Express backend and integrates with Google's Gemini AI for generating educational responses.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for build tooling
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful APIs with structured error handling
- **Session Management**: In-memory storage with extensible storage interface for future database integration
- **Content Validation**: Topic-specific content filtering to ensure educational focus on environmental themes

### Data Storage Solutions
- **Current**: In-memory storage using Map data structures for development/testing
- **Database Ready**: Drizzle ORM configured for PostgreSQL with migration support
- **Schema Design**: Structured tables for users, chat sessions, and chat messages with proper relationships

### Authentication and Authorization
- **Current State**: Basic session-based structure in place
- **User Management**: User creation and retrieval endpoints ready for implementation
- **Session Tracking**: Chat sessions can be associated with users or run anonymously

### AI Integration
- **Provider**: Google Gemini AI via @google/genai package
- **Content Safety**: Built-in topic validation ensuring responses stay focused on environmental education
- **Character Consistency**: System prompts maintain "Chacha Chaudhary" personality and educational mission
- **Response Validation**: Multi-layer content filtering for child-safe, educational responses

### Development and Deployment
- **Build System**: Vite for frontend, esbuild for backend bundling
- **Type Safety**: Full TypeScript coverage with strict configuration
- **CSS Framework**: Tailwind CSS with custom design system variables
- **Component System**: Reusable UI components with consistent styling and behavior

The architecture prioritizes educational content delivery while maintaining a safe, engaging environment for children learning about environmental conservation. The modular design allows for easy scaling and feature additions while keeping the core educational mission intact.

## External Dependencies

### Core Frameworks
- **React**: Frontend UI library with TypeScript support
- **Express.js**: Backend web application framework
- **Vite**: Frontend build tool and development server

### UI and Styling
- **Shadcn/ui**: Pre-built component library based on Radix UI
- **Radix UI**: Headless UI component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

### Database and ORM
- **Drizzle ORM**: Type-safe database toolkit for PostgreSQL
- **@neondatabase/serverless**: PostgreSQL database connection for serverless environments

### AI and External Services
- **@google/genai**: Google Gemini AI integration for generating educational chatbot responses

### State Management and Data Fetching
- **TanStack React Query**: Server state management and caching
- **React Hook Form**: Form handling and validation
- **Zod**: Schema validation for forms and API requests

### Development Tools
- **TypeScript**: Type safety across the entire application
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Development tooling for Replit environment

### Additional Libraries
- **Wouter**: Lightweight routing for React
- **date-fns**: Date manipulation utilities
- **clsx**: Conditional CSS class utility
- **class-variance-authority**: CSS variant management