# PlantCare AI — Testing & Application Flow Documentation

This document verifies the complete application flow and maps out all pages,
API endpoints, and user interactions. All features below were manually tested
end to end and confirmed working.

---

## Pages and Routes

| Page Name     | Route          | Protected | Data Displayed              | Components Used                                                        |
|---------------|----------------|-----------|-----------------------------|------------------------------------------------------------------------|
| Landing       | `/`            | No        | Static marketing content    | Navbar, Hero, Features, Footer                                         |
| Signup        | `/signup`      | No        | Signup form                 | SignupForm                                                            |
| Login         | `/login`       | No        | Login form                  | LoginForm                                                             |
| Dashboard     | `/dashboard`   | Yes       | User's analyzed plants      | UploadButton, PlantList, ImageUploadModal, Footer                     |
| Plant Detail  | `/plants/:id`  | Yes       | Single plant analysis       | ImageViewer, DiseaseBadge, PestBadge, RecommendationList, ExportButton |

---

## API Endpoints

| Method | Endpoint                       | Purpose                                              | LLM Integration |
|--------|--------------------------------|------------------------------------------------------|-----------------|
| GET    | `/`                            | Health/root check                                    | No              |
| GET    | `/health`                      | Health check                                         | No              |
| POST   | `/api/analyze-plant`           | Upload image, analyze with LLM, save plant           | Yes (LangChain) |
| GET    | `/api/plants`                  | Get all of a user's analyzed plants                  | No              |
| GET    | `/api/plants/{plant_id}`       | Get a single plant with full details                 | No              |
| DELETE | `/api/plants/{plant_id}`       | Delete a plant profile (and its image file)          | No              |
| GET    | `/api/plants/{plant_id}/export`| Export a plant analysis as a Markdown file           | No              |

All plant endpoints filter by `user_email`, so users only access their own data.

---

## User Interaction Flow

| User Action                       | What Happens                        | API Called                        | Result                              |
|-----------------------------------|-------------------------------------|-----------------------------------|-------------------------------------|
| Click "Get Started" / "Sign Up"   | Navigate to signup page             | None                              | Signup form displayed               |
| Submit signup form                | Firebase creates account            | Firebase Auth                     | Redirect to login                   |
| Submit login form                 | Firebase authenticates              | Firebase Auth                     | Redirect to dashboard               |
| Click "Upload Plant Photo"        | Open upload modal                   | None                              | Modal visible with file picker      |
| Select image + "Analyze Plant"    | Send image to backend, AI analyzes  | POST `/api/analyze-plant`         | Plant analyzed, saved, card appears |
| Open/refresh dashboard            | Fetch saved plants                  | GET `/api/plants`                 | Saved plants displayed              |
| Click a plant card                | Navigate to detail page             | GET `/api/plants/:id`             | Full plant detail displayed         |
| Click "Export"                    | Generate & download Markdown        | GET `/api/plants/:id/export`      | `.md` file downloaded               |
| Click "Delete" → confirm          | Delete plant from database          | DELETE `/api/plants/:id`          | Plant removed, redirect to dashboard|
| Click "Logout"                    | Sign out from Firebase              | Firebase Auth                     | Redirect to login                   |

---

## Protected Routes

Routes that require authentication (redirect to `/login` if not logged in):

- `/dashboard`
- `/plants/:id`

Protection is enforced by the `ProtectedRoute` component, which checks the
current user via the auth context (`useAuth`).

---

## Error Scenarios Tested

| Scenario                                  | Expected Behavior              | Result             |
|-------------------------------------------|--------------------------------|--------------------|
| Login with invalid credentials            | Show error message             | ✓ Works correctly  |
| Signup with existing email                | Show "already registered"      | ✓ Works correctly  |
| Access protected route without auth       | Redirect to login              | ✓ Works correctly  |
| Submit form with invalid/short input      | Show validation error          | ✓ Works correctly  |
| Delete requires confirmation              | Confirmation dialog appears    | ✓ Works correctly  |
| Access a plant not belonging to the user  | 404 / not returned             | ✓ Works correctly  |

---

## Authentication Flow

1. User signs up → Firebase creates an account (visible in Firebase console).
2. User logs in → Firebase verifies credentials → auth context stores the user.
3. Auth context (`onAuthStateChanged`) keeps the logged-in state across pages.
4. Protected routes check the auth context before rendering.
5. Logout → Firebase `signOut` → user redirected to login.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router DOM
- **Backend:** FastAPI, Uvicorn, SQLite
- **Auth:** Firebase Authentication (email/password)
- **AI:** Google Gemini Vision via LangChain
- **Storage:** SQLite database + local image uploads folder

---

## Known Future Improvements

- Add Firebase token verification on the backend (currently the user's email is
  passed from the frontend; server-side token verification would harden security).
- Optionally serve images through an authenticated endpoint.