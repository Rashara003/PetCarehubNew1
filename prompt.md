# Build a Full-Stack Web Application

Create a modern, responsive, production-ready web application called **"Pet Care Hub"**, a Veterinary Hospital Management System.

## Tech Stack

* Frontend: React.js + Tailwind CSS
* Backend: PHP REST API
* Database: MySQL
* Authentication: JWT
* Password Security: Bcrypt hashing
* Email Service: SMTP (Gmail)

---

# User Roles

Implement Role-Based Access Control (RBAC) with four roles:

1. Admin
2. Veterinarian
3. Pet Owner
4. Visitor

Each role must only access authorized features.

---

# Authentication Module

Features:

* User Registration
* Secure Login using Email and Password
* JWT Authentication
* Forgot Password via Email
* Reset Password using email token
* Password strength validation:

  * Minimum 8 characters
  * Uppercase
  * Lowercase
  * Number
  * Special character
* Account lock after 5 failed login attempts
* Session timeout after 30 minutes inactivity
* Log all login attempts with timestamp and IP address

---

# Landing Website (Visitor Area)

Create a beautiful public website containing:

## Home Page

* Hero section
* Veterinary hospital introduction
* CTA buttons
* Emergency call section

## About Us Page

* Mission
* Vision
* Hospital information

## Services Page

Display services:

* General Checkup
* Vaccination
* Surgery
* Emergency Care
* Grooming
* Laboratory Services

## Veterinarians Page

Display doctor cards with:

* Photo
* Name
* Qualification
* Experience
* Specialization

## Blogs Page

* Blog listing
* Blog details page

## Reviews Page

* User testimonials
* Ratings

## Contact Page

* Contact form
* Google Map integration
* Phone and email details

---

# Pet Owner Module

## Dashboard

Display:

* Upcoming appointments
* Vaccination reminders
* Recent medical records
* Emergency alerts
* Quick actions

## Pet Management

Allow owners to:

* Register multiple pets
* Upload up to 5 pet photos
* Edit pet information
* Deactivate pets

Pet information:

* Pet ID (auto-generated)
* Name
* Species
* Breed
* Age
* Gender
* Weight
* Medical Conditions
* Photo Gallery

---

# Appointment Management

Pet owners can:

* Book appointments online
* Select veterinarian
* Select appointment type
* View real-time availability
* Cancel appointments
* Reschedule appointments
* View appointment history

System requirements:

* Prevent double booking
* Generate unique appointment numbers
* Track statuses:

  * Scheduled
  * Completed
  * Cancelled
  * No Show

---

# Symptom Checker (Novel Feature)

Create an intelligent symptom checker.

Users can:

* Select multiple symptoms
* Enter symptom duration
* Enter symptom frequency
* Add notes

System should classify severity:

* Low
* Medium
* High

Recommendations:

Low:
"Monitor at home for 24–48 hours"

Medium:
"Book a veterinary appointment within 2–3 days"

High:
"Seek emergency care immediately"

Include medical disclaimer.

Allow direct appointment booking from results.

---

# Emergency Priority Alert System (Novel Feature)

Pet owners can:

* Submit emergency alerts
* Select severity:

  * Critical
  * High
  * Moderate
* Add description
* Upload photos/videos
* Provide emergency contact number

Admin features:

* View all emergency alerts
* Assign veterinarian
* Change status:

  * Pending
  * Acknowledged
  * In Progress
  * Resolved

Veterinarians:

* Receive emergency assignments
* View assigned emergencies

Send email notifications immediately.

---

# Digital Medical Records

Veterinarians can:

* Create medical records
* Update medical records
* Add:

  * Examination findings
  * Diagnosis
  * Treatment plan
  * Prescriptions
  * Notes

Maintain complete version history.

Pet owners can:

* View complete medical history
* Download records as PDF

---

# Vaccination Management

Veterinarians can:

* Record vaccinations
* Store:

  * Vaccine Name
  * Manufacturer
  * Batch Number
  * Date
  * Injection Site

System automatically calculates next due date.

Pet owners can:

* View vaccination history
* Receive reminders before due dates

---

# Veterinarian Schedule Management

Admin can:

* Create schedules
* Set working days
* Define appointment slots
* Define breaks
* Block unavailable dates
* Set maximum appointments

Pet owners can view real-time availability.

Veterinarians can view personal schedules.

---

# Notification System

Implement email notifications for:

* Appointment confirmation
* Appointment cancellation
* Appointment reminders
* Vaccination reminders
* Emergency updates
* New appointment notifications

Allow users to enable/disable notification types.

---

# Dashboards

## Admin Dashboard

Show:

* Total appointments
* New registrations
* Emergency alerts
* Revenue summary
* Pending tasks
* Charts and analytics

## Veterinarian Dashboard

Show:

* Today's appointments
* Pending records
* Assigned emergencies
* Quick patient search

## Pet Owner Dashboard

Show:

* Upcoming appointments
* Vaccination status
* Medical history summary

---

# Audit Logging

Log critical activities:

* Login/logout
* Failed logins
* Appointment changes
* Medical record modifications
* Emergency status changes

Store:

* User ID
* Role
* Action
* Timestamp
* IP Address
* Previous values
* Updated values

Admin can search audit logs.

---

# Admin Module

Admin can:

* Manage users
* Create veterinarian accounts
* Manage appointments
* Manage emergency cases
* Register walk-in clients
* Configure hospital settings
* View reports and analytics

---

# Database Designn

Generate a normalized MySQL database with ER diagrams for tables including:

* users
* roles
* pets
* pet_photos
* appointments
* appointment_status
* veterinarians
* schedules
* medical_records
* prescriptions
* vaccinations
* emergency_alerts
* notifications
* blogs
* reviews
* audit_logs
* password_resets

Define primary keys, foreign keys, relationships, and constraints.

---

# UI/UX Requirements

* Modern veterinary-themed design
* Fully responsive
* Mobile-friendly
* Professional healthcare color palette
* Dark mode support
* Dashboard charts and statistics
* Elegant cards and tables
* Toast notifications
* Loading indicators
* Form validation
* Search, filter, pagination

Generate complete frontend, backend APIs, database schema, and project folder structure.
