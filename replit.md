# Placement Preparation Web App

## Overview

This is a modern placement preparation web application designed to help students prepare for job placements through various assessment methods. The platform offers aptitude tests with AI-generated questions, group discussion forums, weekly coding challenges, and comprehensive performance analytics. Built with a full-stack TypeScript architecture, it provides real-time interactions and detailed progress tracking for both students and administrators.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with protected routes based on authentication status
- **UI Components**: Shadcn/ui component library built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and data fetching
- **Theme System**: Custom theme provider with dark/light mode support using CSS variables
- **Component Structure**: Modular component architecture with separate folders for UI components, layout components, and feature-specific components

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with role-based access control
- **Development**: Hot reload setup with Vite middleware in development mode
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes
- **Logging**: Request/response logging with duration tracking for API endpoints

### Authentication & Authorization
- **Provider**: Replit Auth integration using OpenID Connect
- **Session Management**: Express sessions with PostgreSQL session store
- **Role System**: User roles (student/admin) with protected routes and API endpoints
- **Security**: HTTP-only cookies, secure session configuration, and CSRF protection

### Database Architecture
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Schema Design**: Relational schema with proper foreign key relationships
- **Migrations**: Drizzle Kit for schema migrations and database management
- **Tables**: Users, questions, test sessions, discussion topics/messages, coding challenges, and challenge submissions

### Data Models
- **Users**: Profile information with role-based access (student/admin)
- **Questions**: Categorized questions with difficulty levels and explanations
- **Test Sessions**: User test attempts with scores and completion tracking
- **Discussions**: Topic-based group discussions with real-time messaging
- **Challenges**: Weekly coding challenges with submission tracking and leaderboards

### AI Integration
- **Question Generation**: OpenAI GPT-4o integration for generating aptitude questions
- **Discussion Topics**: AI-powered topic generation for group discussions
- **Content Categories**: Support for multiple question categories (aptitude, logical, technical, verbal, quantitative)

### Real-time Features
- **Discussion Updates**: Polling-based real-time updates for group discussion messages
- **Live Leaderboards**: Real-time challenge leaderboard updates
- **Progress Tracking**: Live progress indicators and performance analytics

### Performance & Optimization
- **Code Splitting**: Vite-based code splitting for optimal bundle sizes
- **Query Optimization**: Efficient database queries with proper indexing
- **Caching**: Query-based caching with TanStack Query
- **Asset Optimization**: Optimized image and font loading

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database with connection pooling
- **Authentication**: Replit Auth service for user authentication and session management
- **AI Services**: OpenAI API for question and topic generation

### Development Tools
- **Build System**: Vite for fast development and optimized production builds
- **Package Management**: npm with lockfile for reproducible builds
- **Type Checking**: TypeScript compiler for static type checking

### UI Libraries
- **Component Library**: Radix UI primitives for accessible, unstyled components
- **Styling**: Tailwind CSS for utility-first styling with custom design tokens
- **Icons**: Lucide React for consistent iconography
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Database & ORM
- **ORM**: Drizzle ORM for type-safe database operations
- **Driver**: Neon serverless driver with WebSocket support
- **Validation**: Drizzle Zod for schema validation and type generation

### State Management
- **Server State**: TanStack React Query for server state management and caching
- **Client State**: React's built-in state management with custom hooks

### Development Environment
- **Replit Integration**: Replit-specific plugins for development environment integration
- **Error Tracking**: Runtime error overlay for development debugging
- **Hot Reload**: Fast refresh and hot module replacement for development efficiency