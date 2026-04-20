# OCR-Based Exam Entry and Result Management System

Production-style MERN application for managing classes, courses, exams, students, OCR-based exam entry, and result review.

## Core Modules

1. Class Management
2. Course Management
3. Exam Management
4. Student Management
5. Exam Entry OCR Scan
6. Result Management

## Main Workflow

The system is built around the hierarchy:

`Class -> Course -> Exam -> Student Result`

Admin users can:

- create classes
- create courses under classes
- create exams under courses
- register students under classes
- open the OCR scan page
- select class, course, and exam
- use the computer camera to capture exam papers
- preprocess the image with OpenCV.js
- run local OCR with Tesseract.js
- extract student ID, class value, course code, and marks
- validate the extracted values against the selected academic records
- reject invalid or duplicate results with exact reasons
- save valid results
- review audit logs

Student users can:

- log in securely
- view only their own results
- open result detail pages
- review their profile information

## Tech Stack

### Frontend

- React 18
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- OpenCV.js via `@techstark/opencv-js`
- Tesseract.js

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- JWT authentication
- bcryptjs

## Local OCR First Architecture

This system is designed for `local OCR first`.

Current scan flow:

1. Admin selects class, course, and exam on the OCR page.
2. Camera opens with `navigator.mediaDevices.getUserMedia`.
3. OpenCV.js analyzes the webcam frame for a document rectangle.
4. Once the paper is stable, the page auto-captures.
5. OpenCV.js preprocesses the paper image:
   - grayscale
   - blur
   - edge detection
   - contour detection
   - document extraction
   - perspective correction
   - adaptive thresholding
6. Tesseract.js runs OCR locally in the browser.
7. The frontend extracts fields from OCR text using normalization and regex parsing.
8. The frontend sends the scan package to the backend.
9. The backend re-normalizes the OCR payload and validates it against MongoDB records.
10. The backend saves a result only if all validation checks pass and no duplicate exists.

The OCR pipeline is modular. A cloud OCR engine can be added later without replacing the academic validation flow.

## Validation Rules Enforced Before Save

The backend saves a result only if all of these pass:

- selected class exists
- selected course exists
- selected exam exists
- selected course belongs to the selected class
- selected exam belongs to the selected course
- OCR extracted a student ID
- OCR extracted a class value
- OCR extracted a course code
- OCR extracted marks
- student exists
- student belongs to the selected class
- extracted class matches the selected class
- extracted course code matches the selected course
- marks are numeric
- marks are between `0` and `exam.totalMarks`
- OCR confidence is at or above the configured threshold
- a result for `(userId, examId)` does not already exist

## Duplicate Rule

The result model enforces a unique compound index on:

```text
{ userId: 1, examId: 1 }
```

This blocks saving the same student result twice for the same exam.

## Folder Structure

```text
.
|-- client/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- hooks/
|   |   |-- pages/
|   |   |   |-- admin/
|   |   |   `-- student/
|   |   |-- services/
|   |   `-- utils/
|   |-- .env.example
|   `-- package.json
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- services/
|   `-- utils/
|-- package.json
|-- README.md
`-- PROJECT_INFO.md
```

## Backend Models

- `User`
- `Class`
- `Course`
- `Exam`
- `ExamCapture`
- `Result`
- `AuditLog`

## Key Backend Routes

### Auth

- `POST /api/auth/admin/login`
- `POST /api/auth/student/login`
- `GET /api/auth/me`

### Dashboard

- `GET /api/dashboard/admin`
- `GET /api/dashboard/student`

### Classes

- `POST /api/classes`
- `GET /api/classes`
- `GET /api/classes/:id`
- `PUT /api/classes/:id`

### Courses

- `POST /api/courses`
- `GET /api/courses`
- `GET /api/courses/:id`
- `PUT /api/courses/:id`

### Exams

- `POST /api/exams`
- `GET /api/exams`
- `GET /api/exams/:id`
- `PUT /api/exams/:id`

### Students

- `POST /api/students`
- `GET /api/students`
- `GET /api/students/:id`
- `PUT /api/students/:id`

### OCR Entry

- `POST /api/exam-entry/scan`

### Results

- `GET /api/results`
- `GET /api/results/my-results`
- `GET /api/results/:id`

### Audit Logs

- `GET /api/audit-logs`

## Environment Files

### `server/.env.example`

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/ocr_exam_entry_system
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
DEFAULT_ADMIN_NAME=System Administrator
DEFAULT_ADMIN_ID=ADMIN001
DEFAULT_ADMIN_PASSWORD=Admin@12345
OCR_MIN_CONFIDENCE=60
```

### `client/.env.example`

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Local Setup

### 1. Install dependencies

From the project root:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### 2. Start MongoDB

Run MongoDB locally and make sure the connection string in `server/.env` is correct.

### 3. Start the app

From the project root:

```bash
npm run dev
```

Expected local URLs:

- frontend: `http://localhost:5173`
- backend: `http://localhost:5000`

### 4. Production build

```bash
npm run build
npm start
```

## Default Admin Account

If the configured admin ID does not exist, the backend bootstraps one automatically on server start.

Default values from `.env.example`:

- Admin ID: `ADMIN001`
- Password: `Admin@12345`

Change them before any real deployment.

## OCR Limitations

Local OCR is practical and private, but it still has limits:

1. Low lighting can reduce OCR confidence.
2. Curved or folded papers can break contour detection.
3. Handwritten marks are much harder than printed marks.
4. OCR may confuse similar characters such as `0/O`, `1/I`, or `5/S`.
5. Background clutter can interfere with paper detection.
6. Poor camera focus can produce thresholded images that look clean but OCR badly.
7. Very small text or dense layouts reduce extraction reliability.
8. Browser-based OCR can be slower on low-end devices.

Because of this, the system enforces confidence and validation rules before save instead of trusting OCR blindly.

## Recommended Paper Template Format

For best OCR accuracy, use a clean printed template with strong labels near the top:

```text
Student ID: STU1001
Class: CS202
Course Code: CSC301
Marks: 78
```

Recommended template rules:

- use printed uppercase labels
- keep labels left-aligned
- keep each field on its own line
- avoid decorative backgrounds
- use dark text on white paper
- keep enough margin around the text block
- place marks in a large, clear numeric format
- avoid handwriting when possible
- keep class code and course code short and unambiguous

## Future QR Code Support

A strong next upgrade is QR-assisted exam entry.

Recommended future flow:

1. Print a QR code on each exam sheet.
2. Encode:
   - student ID
   - class code
   - course code
   - exam code
3. Read QR first in the browser.
4. Use OCR only for marks or fallback validation.
5. Compare QR data and OCR data for stronger integrity.

Benefits:

- faster identification
- fewer OCR parsing errors
- easier duplicate control
- improved template standardization

## Build Notes

The client build currently succeeds. Because OpenCV.js is large, the frontend build emits a large chunk warning. That is expected for the current browser-side OCR stack and can be optimized later with deeper code-splitting or alternative OpenCV loading strategies.

