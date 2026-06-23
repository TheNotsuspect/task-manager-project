 Fullstack Task Manager (Task Manager Application)

## Project Overview
This project is a full-fledged web application for task management (Task Manager), developed within the framework of production practice. The application allows users to register, securely log in to the system, create personal tasks, track their completion status, perform contextual search and filter tasks while maintaining the session status.

### Key functionality:
* **Authentication:** Secure registration and authorization using the JWT protocol (JSON Web Tokens). Passwords are hashed using the bcrypt library.
* **CRUD Operations:** Complete task creation, reading, status update, and deletion.
* **User-friendly UX/UI:** Live task name search, completion status filtering and list pagination.
* **Saving a session:** Integration with `localStorage' to prevent filters from being reset when updating pages.

---

## Deployment Link
**Link to a working application:** https://task-manager-project-48xm.onrender.com

---

## Setup Instructions

To run and test the application locally, follow these steps:

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/TheNotsuspect/task-manager.git](https://github.com/TheNotsuspect/task-manager.git)
   cd task-manager