# UniReserve — Smart Campus Resource Booking and Management System

> A secure and responsive web-based platform for browsing campus resources, checking availability, submitting booking requests, tracking booking status, and managing administrative approval workflows.

---

## Project Information

| Field | Details |
|---|---|
| **Project Title** | UniReserve — Smart Campus Resource Booking and Management System |
| **Course Code** | CSE 4100 |
| **Course Name** | Field Work / Industrial Training |
| **Student Name** | Alisha Rahman |
| **Student ID** | 11230121112 |
| **Section** | 7B |
| **Department** | Department of Computer Science and Engineering |
| **Institution** | Northern University of Business and Technology Khulna |
| **Submission Date** | December 2026 |

---

## Project Title

**UniReserve — Smart Campus Resource Booking and Management System**

---

## Submitted By

**Alisha Rahman**  
**ID:** 11230121112  
**Section:** 7B  
Department of Computer Science and Engineering  
Northern University of Business and Technology Khulna  
Khulna 9100, Bangladesh  

---

## Supervised By

**Talha Al Junaid**  
Lecturer  
Department of Computer Science and Engineering  
Northern University of Business and Technology Khulna  
Khulna 9100, Bangladesh  

---

## 📌 Project Description

UniReserve is a field work project developed for **CSE 4100 — Field Work / Industrial Training** under the Department of Computer Science and Engineering at Northern University of Business and Technology Khulna.

The project is a full-stack Smart Campus Resource Booking and Management System designed to simplify the reservation and administration of university resources. It allows students and teachers to browse available campus spaces, check resource availability for a selected date and time, submit booking requests, monitor booking status, receive notifications, and cancel eligible bookings. Administrators can manage campus resources, review Pending requests, approve or reject bookings, monitor registered users, and analyze resource usage through an administrative dashboard.

The system provides an approval-based booking workflow with schedule validation, conflict prevention, role-based authorization, database management, in-system notifications, and email notifications. Its responsive interface allows users to access the essential features from desktop, tablet, and mobile devices.

---

## Objectives

1. **Simplify campus resource booking** — Provide students and teachers with a convenient platform for finding and reserving university rooms, laboratories, auditoriums, sports facilities, and other resources.

2. **Provide resource availability information** — Allow users to check whether a selected resource is available for a specific date and time before submitting a booking request.

3. **Prevent booking conflicts** — Validate booking schedules and prevent overlapping reservations for the same resource.

4. **Support an approval-based workflow** — Submit booking requests with a Pending status and allow administrators to approve or reject each request after reviewing its information.

5. **Provide booking status tracking** — Enable users to view Pending, Approved, Rejected, Cancelled, and Completed booking records.

6. **Improve communication** — Generate system notifications and email messages when a booking request is approved or rejected.

7. **Centralize resource management** — Allow administrators to create, update, view, and archive campus resources from one management interface.

8. **Provide role-based access control** — Restrict administrative operations to authorized administrators while providing appropriate access to students and teachers.

9. **Support administrative reporting** — Present booking totals, approval rates, resource activity, booking-status distributions, and resource usage information.

10. **Ensure responsive access** — Provide an interface that works properly across desktop, tablet, and mobile devices.

---

## Features

### 🏠 Informative Home Page

The Home page introduces UniReserve and provides direct access to resource browsing and availability checking. It also presents resource categories, the booking workflow, platform features, and relevant calls to action.

### 👤 User Registration and Login

Students and teachers can create accounts and securely log in. Authentication is handled using JSON Web Tokens, while user passwords are stored as protected hashes.

### 🏢 Resource Browsing

Users can browse available campus resources such as auditoriums, conference rooms, seminar rooms, meeting rooms, computer laboratories, sports fields, and indoor games rooms.

### 🔍 Resource Search and Filtering

Resources can be searched and filtered according to keywords, category, capacity, and availability status. Sorting options help users locate suitable resources more efficiently.

### 📅 Availability Checking

Users can select a resource, date, start time, and end time to check whether the required booking slot is available.

### 📝 Booking Request Submission

Authenticated students and teachers can submit booking requests by providing:

- Booking date
- Start time
- End time
- Number of participants
- Purpose
- Optional notes

### ✅ Booking Approval and Rejection

Administrators can review Pending booking requests and either approve or reject them. A rejection reason can be recorded and communicated to the user.

### 🚫 Conflict Prevention

Before approving a booking, the system checks the resource schedule again to prevent conflicting or overlapping approved bookings.

### 📋 My Bookings

Users can view their complete booking history and filter records according to booking status. Each record displays the resource, date, time, participant count, location, and current status.

### 🔔 Notification System

The system generates notifications when important booking events occur, including submission, approval, rejection, and cancellation.

### ✉️ Email Notification

Nodemailer is used to send booking decision emails to the email address associated with the user account. Approved and rejected booking requests generate separate email messages.

### ❌ Booking Cancellation

Users can cancel eligible Pending or Approved bookings before their scheduled starting time, subject to backend validation.

### 🛡️ Administrative Dashboard

The administrative dashboard displays:

- Total registered users
- Total campus resources
- Total booking records
- Pending approval count
- Booking-status distribution
- Resource activity
- Quick access to management tools

### 🏗️ Resource Management

Administrators can create, update, view, and archive campus resources. Each resource contains information such as its name, category, location, capacity, facilities, and availability status.

### 📊 Booking Management

Administrators can view all bookings, search booking records, filter them by status, sort them, inspect individual details, and process Pending requests.

### 📈 Usage Report

The Usage Report presents booking totals, approved bookings, active resources, approval rate, booking-status distribution, and bookings per resource.

### 🔐 Role-Based Authorization

Protected backend routes verify the authenticated user and their assigned role before allowing sensitive administrative operations.

### 📱 Responsive Design

The user interface is designed to remain functional and visually organized across different screen sizes and devices.

---

## User Roles

| Role | Main Capabilities |
|---|---|
| **Student** | Register, log in, browse resources, check availability, request bookings, view booking history, cancel eligible bookings, and view notifications |
| **Teacher** | Register, log in, browse resources, check availability, request bookings, view booking history, cancel eligible bookings, and view notifications |
| **Administrator** | Access the dashboard, manage resources, manage bookings, approve or reject requests, view users, and access usage reports |

---

## System Workflow

1. A student or teacher registers or logs in.
2. The system verifies the user’s JWT and role.
3. The user browses the available campus resources.
4. The user selects a resource, date, start time, and end time.
5. The system validates the booking window and checks availability.
6. If the slot is available, the user enters the booking information.
7. The system validates the participant count, required information, and schedule.
8. The booking request is saved with the `Pending` status.
9. The administrator reviews the Pending booking request.
10. The system rechecks availability and potential conflicts.
11. The administrator approves or rejects the request.
12. The booking status is updated in the database.
13. The user receives an in-system notification and an email regarding the decision.
14. The user can view the updated booking status from the My Bookings page.

---

## Repository Structure

```text
UniReserve-Smart-Campus-Resource-Booking-and-Management-System/
│
├── frontend/                              # React and Vite frontend
│   ├── public/                            # Public files and images
│   ├── src/
│   │   ├── assets/                        # Images and frontend assets
│   │   ├── components/                    # Reusable UI components
│   │   │   └── ui/                        # Loading, badges and UI elements
│   │   ├── context/
│   │   │   └── AuthContext.jsx            # Authentication state
│   │   ├── layouts/                       # Application layouts
│   │   ├── pages/                         # User-facing pages
│   │   ├── utils/
│   │   │   └── api.js                     # Backend API helper
│   │   ├── App.jsx                        # Main application component
│   │   ├── index.css                      # Global styles
│   │   ├── main.jsx                       # Frontend entry point
│   │   └── router.jsx                     # Frontend route configuration
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/                               # Node.js and Express backend
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                      # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── adminController.js         # Dashboard and report logic
│   │   │   ├── authController.js          # Registration and login logic
│   │   │   └── bookingController.js       # Booking and decision processing
│   │   ├── middleware/
│   │   │   └── auth.js                    # Authentication and authorization
│   │   ├── models/
│   │   │   ├── User.js                    # User schema
│   │   │   ├── Resource.js                # Resource schema
│   │   │   ├── Booking.js                 # Booking schema
│   │   │   └── Notification.js            # Notification schema
│   │   ├── routes/
│   │   │   ├── authRoutes.js              # Authentication endpoints
│   │   │   ├── resourceRoutes.js          # Resource endpoints
│   │   │   ├── bookingRoutes.js           # Booking endpoints
│   │   │   ├── notificationRoutes.js      # Notification endpoints
│   │   │   └── adminRoutes.js             # Administrative endpoints
│   │   ├── utils/
│   │   │   ├── sendEmail.js               # Nodemailer configuration
│   │   │   └── sendBookingEmail.js         # Booking email templates
│   │   ├── app.js                          # Express application configuration
│   │   └── server.js                       # Backend entry point
│   ├── .env.example                       # Example environment variables
│   ├── package.json
│   └── verify.mjs                         # Verification suite
│
├── diagrams/
│   ├── Activity-Diagram.png
│   ├── ER-Diagram.png
│   ├── System-Architecture.png
│   ├── System-Workflow.png
│   └── Use-Case-Diagram.png
│
├── screenshots/                           # Project interface screenshots
│
├── .gitignore
├── README.md
└── package.json
```

> The names of screenshots, diagrams, and some source files may differ according to the current repository structure.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| **React.js** | Component-based user interface development |
| **Vite** | Frontend development and build tool |
| **React Router** | Client-side routing and protected navigation |
| **Tailwind CSS** | Utility-based styling and responsive layouts |
| **daisyUI** | Reusable interface components |
| **Lucide React** | Icons used throughout the interface |
| **Fetch API** | Communication with backend REST endpoints |

### Backend

| Technology | Purpose |
|---|---|
| **Node.js** | JavaScript runtime for the backend |
| **Express.js** | REST API server and route handling |
| **MongoDB** | Document-based database |
| **Mongoose** | MongoDB schema modeling and database operations |
| **JSON Web Token** | User authentication and protected API access |
| **bcryptjs** | Secure password hashing |
| **Nodemailer** | Booking approval and rejection emails |
| **dotenv** | Environment-variable management |
| **CORS** | Controlled frontend-to-backend communication |

---

## Database Documentation

UniReserve uses MongoDB with Mongoose ODM. The main database collections are `users`, `resources`, `bookings`, and `notifications`.

### Collection 1 — `users`

Stores registered student, teacher, and administrator accounts.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | MongoDB-generated primary identifier |
| `name` | String | Full name of the user |
| `email` | String | Unique email used for login and notifications |
| `password` | String | Hashed user password |
| `role` | String | Student, Teacher, or Admin |
| `createdAt` | Date | Account creation time |
| `updatedAt` | Date | Last account update time |

### Collection 2 — `resources`

Stores information about campus rooms and facilities.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | MongoDB-generated primary identifier |
| `name` | String | Resource name |
| `category` | String | Resource category |
| `location` | String | Campus location |
| `capacity` | Number | Maximum number of participants |
| `facilities` | Array/String | Available facilities |
| `status` | String | Current availability status |
| `isArchived` | Boolean | Indicates whether the resource is archived |

### Collection 3 — `bookings`

Stores booking requests and administrative decisions.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | MongoDB-generated primary identifier |
| `user` | ObjectId | Reference to the requesting user |
| `resource` | ObjectId | Reference to the selected resource |
| `resourceNameSnapshot` | String | Saved resource name at booking time |
| `date` | String/Date | Requested booking date |
| `startTime` | String | Starting time |
| `endTime` | String | Ending time |
| `participants` | Number | Number of participants |
| `purpose` | String | Purpose of the booking |
| `notes` | String | Optional request notes |
| `status` | String | Pending, Approved, Rejected, Cancelled, or Completed |
| `rejectionReason` | String | Reason recorded for a rejected request |
| `decidedBy` | ObjectId | Administrator responsible for the decision |
| `createdAt` | Date | Request creation time |
| `updatedAt` | Date | Last request update time |

### Collection 4 — `notifications`

Stores booking-related messages for users.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | MongoDB-generated primary identifier |
| `user` | ObjectId | Notification recipient |
| `booking` | ObjectId | Related booking |
| `message` | String | Notification message |
| `isRead` | Boolean | Read or unread status |
| `createdAt` | Date | Notification creation time |

---

## Database Relationships

```text
USER 1 ───────── N BOOKING
RESOURCE 1 ───── N BOOKING
USER 1 ───────── N NOTIFICATION
BOOKING 1 ────── N NOTIFICATION
ADMIN/USER 1 ─── N BOOKING DECISIONS
```

- One user can submit multiple booking requests.
- One resource can be associated with multiple non-conflicting bookings.
- Each booking belongs to one user and one resource.
- A booking can generate one or more notifications.
- An administrator can process multiple booking decisions.

---

## Project Installation Instructions

### Prerequisites

Before installing the project, make sure the following are available:

- Node.js
- npm
- Git
- MongoDB Atlas account or local MongoDB server
- Gmail account with 2-Step Verification and an App Password for email notifications

### Step 1 — Clone the Repository

```bash
git clone https://github.com/alisharahman1702-bit/UniReserve-Smart-Campus-Resource-Booking-and-Management-System.git
```

```bash
cd UniReserve-Smart-Campus-Resource-Booking-and-Management-System
```

### Step 2 — Install the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_google_app_password
```

Start the backend server:

```bash
npm run dev
```

If the project does not contain a development script, use:

```bash
npm start
```

### Step 3 — Install the Frontend

Open another terminal and run:

```bash
cd frontend
npm install
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

The backend will normally be available at:

```text
http://localhost:5000
```

---

## Environment Variable Security

The real `.env` file must never be uploaded to GitHub. It contains sensitive database credentials, JWT secrets, and Gmail App Passwords.

The `.gitignore` file should contain:

```gitignore
node_modules/
.env
.env.*
!.env.example
dist/
.venv/
*.zip
```

Only placeholder values should be included in `.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email_address
EMAIL_PASS=your_google_app_password
```

---

## Main API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/auth/me` | Authenticated | Retrieve the current user |

### Resources

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/resources` | Public/Authenticated | Retrieve resources |
| GET | `/api/resources/:id` | Public/Authenticated | Retrieve one resource |
| POST | `/api/resources` | Admin | Create a resource |
| PATCH | `/api/resources/:id` | Admin | Update a resource |
| PATCH | `/api/resources/:id/archive` | Admin | Archive a resource |

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/bookings` | Authenticated | Submit a booking request |
| GET | `/api/bookings/my` | Authenticated | Retrieve personal bookings |
| GET | `/api/bookings/:id` | Authenticated/Admin | Retrieve booking details |
| PATCH | `/api/bookings/:id/cancel` | Authenticated | Cancel an eligible booking |
| PATCH | `/api/bookings/:id/approve` | Admin | Approve a Pending booking |
| PATCH | `/api/bookings/:id/reject` | Admin | Reject a Pending booking |

### Notifications

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/notifications` | Authenticated | Retrieve personal notifications |
| PATCH | `/api/notifications/:id/read` | Authenticated | Mark a notification as read |
| PATCH | `/api/notifications/read-all` | Authenticated | Mark all notifications as read |

### Administration

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/admin/dashboard` | Admin | Retrieve dashboard statistics |
| GET | `/api/admin/bookings` | Admin | Retrieve all booking records |
| GET | `/api/admin/users` | Admin | Retrieve registered users |
| GET | `/api/admin/usage-report` | Admin | Retrieve resource usage information |

> Endpoint names should be adjusted if the route names in the source code are different.

---

## Email Notification Process

When an administrator approves or rejects a booking request, the backend performs the following actions:

1. Retrieves the booking and its associated user.
2. Updates the booking status.
3. Saves the administrative decision in MongoDB.
4. Creates an in-system notification.
5. Retrieves the user’s registered email address.
6. Generates an approval or rejection email.
7. Sends the email through Nodemailer using the configured Gmail account.

The recipient is selected dynamically from the booking owner’s database record. Therefore, emails are not sent to one fixed user; each user receives the decision for their own booking request.

---

## Booking Statuses

| Status | Meaning |
|---|---|
| **Pending** | The request is waiting for administrative review |
| **Approved** | The administrator approved the booking |
| **Rejected** | The administrator rejected the request with a reason |
| **Cancelled** | The user cancelled the booking |
| **Completed** | The scheduled booking has finished |

---

## Security Implementation

- Passwords are protected using bcrypt hashing.
- JWTs are used to authenticate protected requests.
- Administrative middleware restricts sensitive operations.
- Booking ownership is checked before personal details are returned.
- Backend validation checks dates, times, participant counts, and booking conflicts.
- Sensitive configuration values are stored in environment variables.
- Gmail App Passwords and MongoDB credentials are excluded from Git.
- Archived resources remain available for historical records without appearing as active resources.

---

## Testing and Validation

| Test Area | Expected Result |
|---|---|
| User registration | A valid student or teacher account is created |
| User login | The user receives authenticated access |
| Invalid login | Access is denied with an appropriate message |
| Resource search | Matching resources are displayed |
| Availability check | Available or unavailable feedback is returned |
| Booking submission | A valid request is stored as Pending |
| Capacity validation | Requests exceeding resource capacity are rejected |
| Time-conflict validation | Overlapping bookings are prevented |
| Booking approval | Status changes to Approved and the user is notified |
| Booking rejection | Status changes to Rejected with a recorded reason |
| Email delivery | The registered user receives the decision email |
| Booking cancellation | An eligible request changes to Cancelled |
| Admin authorization | Non-admin users cannot access administrative endpoints |
| Responsive layout | Pages remain usable across supported screen sizes |

---

## Deployment

| Application Part | Suggested Platform |
|---|---|
| **Frontend** | Vercel or Netlify |
| **Backend** | Render or Railway |
| **Database** | MongoDB Atlas |
| **Email Service** | Gmail SMTP through Nodemailer |

### Frontend Deployment

1. Push the project to GitHub.
2. Import the repository into Vercel or Netlify.
3. Select the `frontend` directory as the project root.
4. Add the backend API URL as a frontend environment variable.
5. Build and deploy the frontend.

### Backend Deployment

1. Create a web service on Render or Railway.
2. Connect the GitHub repository.
3. Select the `backend` directory as the service root.
4. Configure the build command:

```bash
npm install
```

5. Configure the start command:

```bash
npm start
```

6. Add the required environment variables through the deployment platform.
7. Deploy the backend service.

### Production Environment Variables

```env
PORT=5000
MONGO_URI=your_production_mongodb_connection_string
JWT_SECRET=your_production_jwt_secret
EMAIL_USER=your_sender_email
EMAIL_PASS=your_google_app_password
FRONTEND_URL=your_deployed_frontend_url
```

**Live Frontend Link:** Add the deployed frontend URL here  
**Live Backend Link:** Add the deployed backend URL here  

---

## Project Diagrams

The project documentation includes:

- System Architecture Diagram
- Use Case Diagram
- Activity Diagram
- Entity–Relationship Diagram
- System Workflow Diagram

These diagrams describe the relationships among students, teachers, administrators, frontend components, backend APIs, database collections, booking validation, and administrative decision processing.

---

## Future Improvements

- Add institutional email verification.
- Add password-reset functionality.
- Add calendar integration.
- Add downloadable booking receipts.
- Add recurring booking support.
- Add automatic reminders before approved bookings.
- Add resource-maintenance scheduling.
- Add audit logs for administrative activities.
- Add advanced analytical reports and report exporting.
- Add production-level email delivery through a dedicated email provider.

---

## Academic Information

This project was developed for **CSE 4100 — Field Work / Industrial Training** under the Department of Computer Science and Engineering at Northern University of Business and Technology Khulna.

### Submitted By

**Alisha Rahman**  
**ID:** 11230121112  
**Section:** 7B  
Department of Computer Science and Engineering  
Northern University of Business and Technology Khulna  
Khulna 9100, Bangladesh  

### Supervised By

**Talha Al Junaid**  
Lecturer  
Department of Computer Science and Engineering  
Northern University of Business and Technology Khulna  
Khulna 9100, Bangladesh  

---

## License

This project was developed for academic and educational purposes. Any reuse or redistribution should properly acknowledge the project developer and institution.

---

## Acknowledgement

The developer expresses sincere gratitude to **Talha Al Junaid, Lecturer, Department of Computer Science and Engineering, Northern University of Business and Technology Khulna**, for his valuable supervision, guidance, and support throughout the development of the UniReserve project.

---

© 2026 Alisha Rahman. UniReserve — Smart Campus Resource Booking and Management System.
