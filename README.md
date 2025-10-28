# Inner Exodus Frontend

A modern Angular application for managing personal development challenges. This frontend connects to the Inner Exodus Spring Boot backend API.

## 🎯 Project Overview

This Angular frontend provides a complete interface for the Inner Exodus challenge management system, allowing users to:

- **Browse and discover challenges** with advanced filtering
- **Create and edit challenges** with comprehensive forms
- **Enroll in challenges** with customization options
- **Track progress** and manage enrolled challenges
- **View detailed challenge information** with media content

## 🚀 Features

### Challenge Management
- ✅ **Full CRUD Operations** - Create, read, update, delete challenges
- ✅ **Advanced Filtering** - Filter by category, difficulty, subscription type
- ✅ **Pagination & Sorting** - Handle large datasets efficiently
- ✅ **Media Support** - Video, audio, and image content
- ✅ **Rich Forms** - Dynamic arrays for tags, benefits, requirements

### User Experience
- ✅ **Responsive Design** - Works on all device sizes
- ✅ **Modern UI** - Bootstrap 5 with custom styling
- ✅ **Loading States** - Visual feedback for all operations
- ✅ **Error Handling** - Graceful error messages and recovery
- ✅ **Type Safety** - Full TypeScript implementation

### Challenge Fields Supported

The application supports **ALL** challenge fields from your Spring Boot backend:

#### Basic Information
- `title` (required) - Challenge name
- `description` (required) - Short description
- `detailedDescription` - Extended description
- `category` - EMOTIONAL, MENTAL, PHYSICAL
- `difficultyLevel` - BEGINNER, INTERMEDIATE, ADVANCED

#### Challenge Settings
- `durationDays` - Challenge duration (1-365 days)
- `minDurationMinutes` - Minimum session time
- `maxDurationMinutes` - Maximum session time
- `pointsPerCompletion` - Points awarded
- `bonusPoints` - Additional bonus points
- `isPremium` - Premium content flag
- `isActive` - Active status

#### Metadata & Content
- `tags[]` - Array of challenge tags
- `benefits[]` - Array of challenge benefits
- `requirements[]` - Array of requirements
- `thumbnailUrl` - Challenge image URL

#### Media Content
- `introVideoUrl` - Introduction video
- `backgroundMusicUrl` - Background music
- `instructionalAudioUrl` - Guided audio instructions

#### System Fields
- `createdBy` - Creator information
- `createdAt` / `updatedAt` - Timestamps
- `totalEnrollments` - Enrollment statistics
- `averageCompletionRate` - Success metrics

## 🛠 Technology Stack

- **Angular 17** - Latest version with standalone components
- **TypeScript** - Type-safe development
- **Bootstrap 5** - Modern responsive design
- **RxJS** - Reactive programming
- **Font Awesome** - Professional icons
- **SCSS** - Enhanced styling capabilities

## 📁 Project Structure

```
src/
├── app/
│   ├── components/           # Angular components
│   │   ├── challenge-list/   # Browse & filter challenges
│   │   ├── challenge-form/   # Create/edit forms
│   │   ├── challenge-detail/ # Detailed challenge view
│   │   └── enrolled-challenges/ # User's enrolled challenges
│   ├── models/              # TypeScript interfaces
│   │   └── challenge.model.ts # Complete type definitions
│   ├── services/            # Angular services
│   │   └── challenge.service.ts # API integration
│   ├── app.component.ts     # Main application
│   ├── app.config.ts        # Configuration
│   └── app.routes.ts        # Routing setup
├── styles.scss              # Global styles
├── index.html               # Main HTML
└── main.ts                  # Bootstrap file
```

## 🏗 Installation & Setup

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Angular CLI: `npm install -g @angular/cli`

### Installation Steps

1. **Navigate to project directory:**
   ```bash
   cd inner-exodus-frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   # or
   ng serve
   ```

4. **Open in browser:**
   ```
   http://localhost:4200
   ```

### Production Build
```bash
npm run build
# or
ng build --configuration production
```

## 🔗 Backend Integration

The frontend connects to your Spring Boot backend at `http://localhost:8080`. Ensure these endpoints are available:

### Required API Endpoints
- `GET /api/challenges` - List challenges with filtering
- `GET /api/challenges/categories` - Get categories
- `GET /api/challenges/{id}` - Get challenge details
- `POST /api/challenges` - Create new challenge
- `PUT /api/challenges/{id}` - Update challenge
- `DELETE /api/challenges/{id}` - Delete challenge
- `POST /api/challenges/{id}/enroll` - Enroll in challenge
- `GET /api/challenges/enrolled` - Get user enrollments
- `PUT /api/challenges/enrollment/{id}/pause` - Pause enrollment
- `PUT /api/challenges/enrollment/{id}/resume` - Resume enrollment

### API Configuration
To change the backend URL, update `src/app/services/challenge.service.ts`:
```typescript
private readonly apiUrl = 'http://your-backend-url/api/challenges';
```

## 📱 Components Overview

### ChallengeListComponent
- **Purpose**: Browse and discover challenges
- **Features**: 
  - Grid layout with challenge cards
  - Category overview with statistics
  - Advanced filtering (category, difficulty, subscription)
  - Pagination and sorting
  - Quick enrollment functionality

### ChallengeFormComponent
- **Purpose**: Create and edit challenges
- **Features**:
  - Comprehensive reactive form
  - All backend fields supported
  - Dynamic form arrays (tags, benefits, requirements)
  - Form validation with error messages
  - Media content management

### ChallengeDetailComponent
- **Purpose**: Detailed challenge information
- **Features**:
  - Hero section with challenge image
  - Complete challenge information display
  - Benefits and requirements lists
  - Enrollment modal with customization
  - Media content display
  - Edit and delete actions

### EnrolledChallengesComponent
- **Purpose**: User's enrolled challenges dashboard
- **Features**:
  - Progress tracking with visual indicators
  - Status management (pause/resume)
  - Summary statistics
  - Filtering and sorting options
  - Challenge action buttons

## 🎨 Styling & Design

### Design System
- **Color Scheme**: Category-specific colors (Emotional: Red, Mental: Teal, Physical: Blue)
- **Typography**: Segoe UI font family
- **Components**: Bootstrap 5 with custom enhancements
- **Icons**: Font Awesome 6 for consistency

### Custom Features
- Smooth animations and transitions
- Loading spinners for all async operations
- Hover effects on interactive elements
- Responsive design for all screen sizes
- Category-specific color coding

## 🔄 Data Flow

1. **Service Layer**: `ChallengeService` handles HTTP communication
2. **Models**: TypeScript interfaces ensure type safety
3. **Components**: Display data and handle user interactions
4. **Routing**: Angular router manages navigation

## 🛡 Error Handling

- **Network Errors**: Caught and displayed to users
- **Form Validation**: Prevents invalid submissions
- **Loading States**: Provide user feedback
- **Graceful Fallbacks**: For missing or invalid data

## 🚀 Performance Features

- **Lazy Loading**: Components loaded on demand
- **OnPush Change Detection**: Optimized performance
- **HTTP Caching**: Reduced API calls
- **Pagination**: Efficient data handling

## 🔮 Future Enhancements

- [ ] **Authentication & Authorization**
- [ ] **Real-time Notifications**
- [ ] **Offline Support with PWA**
- [ ] **Advanced Analytics Dashboard**
- [ ] **Social Features & Sharing**
- [ ] **Mobile App (Ionic/Capacitor)**
- [ ] **Dark Mode Theme**
- [ ] **Internationalization (i18n)**

## 📊 Development Guidelines

### Code Style
- Follow Angular style guide
- Use meaningful component and variable names
- Implement proper TypeScript types
- Add JSDoc comments for complex functions

### Testing Strategy
- Unit tests for components and services
- Integration tests for critical user flows
- E2E tests for complete user journeys

### Performance Best Practices
- Use OnPush change detection strategy
- Implement proper unsubscription patterns
- Optimize bundle size with lazy loading
- Use trackBy functions in *ngFor loops

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes
4. Add tests if applicable
5. Commit changes: `git commit -m "Add new feature"`
6. Push to branch: `git push origin feature/new-feature`
7. Submit a pull request

## 📄 License

This project is part of the Inner Exodus application suite.

---

## 🎯 Quick Start Commands

```bash
# Development
npm start                 # Start dev server
npm run build            # Build for production
npm test                 # Run unit tests
npm run lint             # Check code style

# Deployment
npm run build --prod     # Production build
ng deploy                # Deploy to hosting
```

**Note**: Make sure your Spring Boot backend is running at `http://localhost:8080` before starting the frontend development server.
