# Project Info

This repository now implements an `OCR-Based Exam Entry and Result Management System` built around:

- Class Management
- Course Management
- Exam Management
- Student Management
- Exam Entry OCR Scan
- Result Management

## Current Implementation Summary

### Backend

- JWT auth with separate admin and student login routes
- role-based route protection
- MongoDB models for:
  - `User`
  - `Class`
  - `Course`
  - `Exam`
  - `ExamCapture`
  - `Result`
  - `AuditLog`
- CRUD controllers for classes, courses, exams, and students
- admin and student dashboard endpoints
- OCR exam-entry save pipeline with:
  - OCR payload normalization
  - academic relationship validation
  - student lookup
  - duplicate detection
  - result calculation from extracted marks
  - audit logging

### Frontend

- admin dashboard
- class management page
- course management page
- exam management page
- student management page
- OCR exam-entry scan page
- result management page
- audit log page
- student dashboard
- my results page
- result detail page
- profile page

### OCR Flow

- webcam capture through `getUserMedia`
- paper preprocessing with OpenCV.js
- local OCR with Tesseract.js
- regex and normalization based extraction
- backend validation before save

## Important Save Rule

The backend does **not** save a result unless all required academic, OCR, and duplicate checks pass.

## Main Documents

- [README.md](/c:/Users/hp/Desktop/Ai%20%20capture%20%20papre/README.md)
- [server/.env.example](/c:/Users/hp/Desktop/Ai%20%20capture%20%20papre/server/.env.example)
- [client/.env.example](/c:/Users/hp/Desktop/Ai%20%20capture%20%20papre/client/.env.example)

