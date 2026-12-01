# Student Portal

A web app for schools to manage their students, teachers, classes and courses in one place.

A school picks a plan and pays through Stripe. Its admin can then add teachers and students, create classes, and buy courses to assign to those classes. Students log in to see which classes they're in and which courses they still have to finish.

More about the project, with screenshots: [hire-tom.co.uk/work/student-portal](https://hire-tom.co.uk/work/student-portal)

The live demo on Azure is offline now that my free tier has ended.

## Stack

- **Frontend:** React 19, React Router, Axios, D3
- **Backend:** Node.js, Express 5, MongoDB with Mongoose
- **Auth:** JWT, bcrypt password hashing, separate logins for schools and students. Protected routes check the user's role and that they belong to the school or class they're changing.
- **Payments:** Stripe Checkout, with a signed webhook for course purchases
- **Hosting:** Azure Static Web Apps (frontend) and Azure App Service (API), deployed by GitHub Actions on push

## How it works

**Signing up a school**

1. The school picks a plan (Starter, Growth or Enterprise) and enters its details.
2. The API saves the school as pending and creates a Stripe Checkout session.
3. After paying, the school comes back to the app. The API looks up the Checkout session from Stripe, checks the payment went through, then activates the school on the chosen plan and logs the admin in.

**Buying a course**

1. A school admin picks a course and pays through Stripe Checkout.
2. Stripe calls `POST /api/payments/webhook`. The API checks the webhook signature with `STRIPE_WEBHOOK_SECRET` and rejects anything that doesn't verify.
3. On `checkout.session.completed`, the course is added to the school, ready to assign to classes.

**Roles**

- **School admin:** manages teachers, students, classes and courses, up to the limits of the plan
- **Teacher:** works with the classes they're given
- **Student:** sees their classes and courses, and can request access to a school

## Project layout

```
backend/
  src/
    controllers/   auth, schools, classes, courses, students
    middleware/    JWT auth and role checks
    models/        School, User, Class, Course, Module, Lesson, Payment, AccessRequest
    routes/        one file per area, mounted under /api
  scripts/seedCourses.js
frontend/
  src/
    pages/         school, student and dashboard pages
    components/    dashboard widgets, forms, header, private routes
```

## Running it locally

You need Node 20+, MongoDB (local or Atlas) and a Stripe account in test mode.

**Backend**

Create `backend/.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/student-portal
JWT_SECRET=any-long-random-string
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CLIENT_URL=http://localhost:3000
ALLOWED_ORIGIN=http://localhost:3000
```

```
cd backend
npm install
node scripts/seedCourses.js
npm run dev
```

To test course purchases locally, forward Stripe's webhooks with the Stripe CLI:

```
stripe listen --forward-to localhost:5000/api/payments/webhook
```

**Frontend**

```
cd frontend
npm install
npm start
```

The app opens at http://localhost:3000 and calls the API at `REACT_APP_API_URL` from `frontend/.env.development`.

**Docker**

`docker compose up` starts the API, the frontend and a MongoDB container. It reads the API settings from `backend/.env`.
