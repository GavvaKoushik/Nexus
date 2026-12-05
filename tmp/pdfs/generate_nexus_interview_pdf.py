from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether

OUT = Path("output/pdf/NEXUS_Interview_Questions_and_Answers.pdf")
OUT.parent.mkdir(parents=True, exist_ok=True)

sections = [
("1. Project overview and architecture", [
("What problem does NEXUS solve?", "NEXUS is a team collaboration and work-tracking platform. It lets organization members create projects, manage tasks through a Kanban workflow, collaborate with comments and attachments, and see an activity history."),
("Give a 60-second overview of NEXUS.", "NEXUS is a full-stack work-management application built with React and TypeScript on the frontend, and Java, Spring Boot, JPA/Hibernate, and PostgreSQL on the backend. It supports organizations, projects, tasks, comments, attachments, activity tracking, JWT authentication, and organization-level access checks."),
("What is the overall architecture?", "The React frontend calls REST APIs in Spring Boot. Controllers receive HTTP requests, services contain business rules, repositories access PostgreSQL using JPA/Hibernate, and DTOs shape request and response data."),
("Why did you choose this technology stack?", "React and TypeScript provide a component-based, type-safe frontend. Spring Boot provides a structured Java backend with validation, security, and JPA integration. PostgreSQL is a reliable relational database for connected entities such as users, organizations, projects, and tasks."),
("What are the main features?", "Registration and login, organization and member management, project creation, task creation and status updates, task comments, file attachments, an activity timeline, risks, incidents, and a dashboard-oriented frontend."),
("How does the frontend communicate with the backend?", "It sends HTTP requests to REST endpoints. For protected requests it includes the JWT in the Authorization header as a Bearer token."),
("What does layered architecture mean here?", "Each layer has one responsibility: controllers handle HTTP, services enforce business rules, repositories persist data, and entities map objects to database tables. This makes code easier to test and maintain."),
("Why use DTOs?", "DTOs prevent exposing JPA entities directly. They control exactly what the API accepts or returns, reduce accidental data exposure, and avoid serialization problems from entity relationships."),
("What are the key API paths?", "Examples are /api/auth/login for authentication, /api/organizations for organizations, /api/organizations/{organizationId}/projects for projects, /api/projects/{projectId}/tasks for tasks, and nested task endpoints for comments, attachments, and activities."),
("Which HTTP status codes do you use?", "GET normally returns 200, successful creation returns 201 Created, invalid input returns 400, an unauthenticated request returns 401, unauthorized access returns 403, and missing resources should return 404."),
]),
("2. Authentication and authorization", [
("Explain the login flow.", "The user submits credentials. The backend verifies the password using BCrypt, generates a JWT for a valid user, and returns it. The frontend includes the token with later protected requests."),
("How does JWT authentication work?", "The token identifies the user and is signed by the server. On each protected request, the JWT filter reads the Bearer token, validates it, extracts the email, loads the user details, and stores authentication in Spring Security's context."),
("Why use BCrypt?", "BCrypt is a password-hashing algorithm with a salt and work factor. Passwords are never stored in plain text, so a database leak does not directly expose user passwords."),
("What does the JWT filter do?", "It extends OncePerRequestFilter. It reads the Authorization header, checks for the Bearer prefix, validates the token, loads the corresponding user, and sets the authenticated principal in SecurityContextHolder."),
("Why is the application stateless?", "With JWT, the server does not keep a session for each user. Each request contains the token needed for authentication, which makes the backend simpler to scale across multiple instances."),
("What is authentication versus authorization?", "Authentication answers who the user is. Authorization answers whether that authenticated user may perform a particular action or access a particular resource."),
("How is access controlled at organization level?", "Before reading or creating tasks, the service retrieves the current user and verifies an OrganizationMember record exists for that user and the task's organization. Otherwise it throws a ForbiddenException."),
("What organization roles exist?", "The model includes OWNER, ADMIN, and MEMBER roles. They are stored on OrganizationMember, which represents a user's membership in a specific organization."),
("Do the roles currently enforce different task permissions?", "Not fully. The current task service enforces organization membership and allows any member to create or update tasks. A next step is to enforce role-specific rules, such as restricting member management or project deletion to OWNER and ADMIN."),
("How would you implement stricter RBAC?", "I would create reusable authorization checks or use method security annotations. Each sensitive operation would check the caller's OrganizationMember role, then allow or reject the operation based on a clear permission matrix."),
("Why check an assignee's membership?", "It prevents assigning a task to a user who is outside the organization, which avoids cross-organization data and workflow leakage."),
("How would you improve JWT security for production?", "Keep secrets in environment variables or a secret manager, use HTTPS, set short-lived access tokens with refresh tokens, handle token revocation if needed, validate issuer and expiration, and add rate limits to login endpoints."),
]),
("3. Data model, JPA, and PostgreSQL", [
("What are the main entities?", "Important entities include User, Organization, OrganizationMember, Project, Task, TaskComment, TaskAttachment, TaskActivity, Risk, and Incident."),
("Why do you have OrganizationMember as its own entity?", "The user-organization relationship has extra data: role and joinedAt. A separate entity models this many-to-many relationship cleanly and can enforce a unique organization-user pair."),
("Explain Project and Task relationship.", "A project belongs to one organization, and tasks belong to one project. Each Task has a ManyToOne relationship to Project, while a project can have many tasks."),
("Explain reporter and assignee in Task.", "Both reference User. The reporter is the authenticated user who created the task and is mandatory. The assignee is optional and is checked to ensure they belong to the same organization."),
("Why use LAZY fetching?", "LAZY fetching avoids automatically loading related objects that may not be needed. It reduces unnecessary queries and payload work, especially for connected entities."),
("What are JPA and Hibernate?", "JPA is the Java specification for persistence. Hibernate is the implementation used here to map Java entities and relationships to PostgreSQL tables and queries."),
("What is a repository?", "A Spring Data repository provides database operations such as find, save, and custom query methods, letting services work with objects instead of writing repetitive SQL for common operations."),
("How is task status stored?", "TaskStatus is an enum with TODO, IN_PROGRESS, IN_REVIEW, and DONE. It is persisted as a string, which keeps the stored value readable and stable."),
("How are timestamps managed?", "The Task entity uses JPA lifecycle hooks. PrePersist sets createdAt and updatedAt, and PreUpdate refreshes updatedAt whenever the task changes."),
("What indexes would you add later?", "I would index commonly filtered foreign keys and lookup fields: organization_id, project_id, reporter_id, assignee_id, task status, due date, and the unique user email field."),
("Why PostgreSQL instead of a NoSQL database?", "The application has strongly related data and benefits from referential integrity, joins, transactions, and a clear relational schema. PostgreSQL fits those needs well."),
("What is an N+1 query problem?", "It occurs when one query loads a list and then separate queries load a relation for each item. I would avoid it with fetch joins, entity graphs, projections, and by returning DTOs designed for each screen."),
]),
("4. Tasks, collaboration, and business logic", [
("Explain task creation flow.", "The frontend sends a POST request with the JWT. The backend gets the authenticated user, fetches the project, verifies organization membership, validates the optional assignee, sets the new task to TODO, saves it, records TASK_CREATED activity, and returns a TaskResponse."),
("Why do new tasks start in TODO?", "It establishes a predictable workflow. A newly created task has not started yet, so TODO is the correct default state."),
("Explain task status update flow.", "The backend finds the current user and task, checks the user's membership in the task's organization, changes the enum status, saves the task, and records a STATUS_CHANGED activity."),
("What is Kanban in this project?", "Kanban represents work visually by state. NEXUS uses TODO, IN_PROGRESS, IN_REVIEW, and DONE, allowing teams to see progress and move tasks through delivery stages."),
("How does the activity timeline work?", "When significant actions occur, such as task creation or a status change, the service creates a TaskActivity record with the task, actor, activity type, description, and timestamp. The frontend can list this history."),
("How do comments and attachments help collaboration?", "Comments keep task discussion in context. Attachments let users associate relevant files with a task, so the information needed to complete work is kept near the work item."),
("How should attachments be stored in production?", "Use object storage such as S3 or a compatible service. Store only metadata and the object key in PostgreSQL, enforce file size/type limits, scan uploads, and use signed URLs for controlled downloads."),
("How would you add notifications?", "Create notification events when assignments, comments, status changes, or due-date events occur. Initially email or in-app polling would work; later WebSockets or server-sent events can provide real-time updates."),
("How would you add filtering and pagination?", "Accept query parameters such as status, assignee, priority, and page/size. Use Spring Data Pageable and return paginated DTO responses rather than loading every task at once."),
("What happens if two users update the same task?", "Currently, the later save can overwrite the earlier one. For production, I would add optimistic locking with a version field. A stale update would receive a conflict response and the UI could ask the user to refresh."),
]),
("5. Frontend, testing, and production readiness", [
("How do you protect frontend routes?", "A protected-route component checks whether the user has an authenticated session/token before rendering private pages. Otherwise it redirects to login."),
("How do you manage auth state in React?", "An AuthContext holds user and authentication state so components can access it without prop drilling. The API client adds the token to protected requests."),
("How does the UI update after an API action?", "After a successful create or update request, the frontend refreshes or updates the local task data so the task board and detail view reflect the returned backend state."),
("What validation exists?", "Spring Boot validation validates request DTOs before service logic. The frontend should also validate required fields for a better user experience, but backend validation remains the source of truth."),
("How do you handle errors?", "A global exception handler centralizes error responses. Services throw meaningful exceptions such as ForbiddenException, and the frontend can display a clear message based on the HTTP response."),
("How would you test this project?", "Unit-test services and JWT logic, use repository tests for persistence behavior, controller integration tests for API status codes and security, and end-to-end tests for login, task creation, and task movement."),
("What was challenging about this project?", "Connecting security with multi-organization data access was challenging. The key lesson was that authentication alone is not enough; every resource action must verify the user has access to that resource's organization."),
("What is one bug you could discuss?", "A realistic example is a task being assigned to a user outside the organization. I prevented that by looking up the assignee and verifying an OrganizationMember record exists before saving the task."),
("What would you improve next?", "I would add role-specific authorization, pagination and filters, optimistic locking, comprehensive automated tests, secure cloud attachment storage, notifications, and deployment configuration through environment variables."),
("How would you deploy it?", "Build the React app as static assets and deploy it to a frontend host. Package Spring Boot as a container or JAR on a backend host, use managed PostgreSQL, configure CORS and secrets through environment variables, and enable logs, health checks, and database backups."),
("What did you personally learn?", "I learned how a full-stack application connects UI flows, REST design, Spring Security, JWT authentication, JPA relationships, PostgreSQL persistence, validation, and authorization checks into one reliable system."),
("What would you say is the strongest engineering part?", "The strongest part is enforcing organization boundaries throughout task operations: the authenticated user is resolved from the JWT, membership is checked before access, and assignees are validated against the same organization."),
]),
]

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='TitleNexus', parent=styles['Title'], fontName='Helvetica-Bold', fontSize=24, leading=29, textColor=colors.HexColor('#15233b'), alignment=TA_CENTER, spaceAfter=8))
styles.add(ParagraphStyle(name='Subtitle', parent=styles['Normal'], fontName='Helvetica', fontSize=10.5, leading=15, textColor=colors.HexColor('#526275'), alignment=TA_CENTER, spaceAfter=18))
styles.add(ParagraphStyle(name='SectionNexus', parent=styles['Heading1'], fontName='Helvetica-Bold', fontSize=15, leading=19, textColor=colors.HexColor('#1d4ed8'), spaceBefore=12, spaceAfter=9, keepWithNext=True))
styles.add(ParagraphStyle(name='Question', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=10.5, leading=14, textColor=colors.HexColor('#18212f'), spaceAfter=3))
styles.add(ParagraphStyle(name='Answer', parent=styles['Normal'], fontName='Helvetica', fontSize=9.4, leading=13, textColor=colors.HexColor('#374151'), leftIndent=4, spaceAfter=9))
styles.add(ParagraphStyle(name='Footer', parent=styles['Normal'], fontName='Helvetica', fontSize=8, textColor=colors.HexColor('#64748b'), alignment=TA_CENTER))

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor('#dbe4ef'))
    canvas.line(doc.leftMargin, 14 * mm, A4[0] - doc.rightMargin, 14 * mm)
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(colors.HexColor('#64748b'))
    canvas.drawCentredString(A4[0] / 2, 9 * mm, f'NEXUS Interview Preparation  |  Page {doc.page}')
    canvas.restoreState()

doc = SimpleDocTemplate(str(OUT), pagesize=A4, rightMargin=17*mm, leftMargin=17*mm, topMargin=16*mm, bottomMargin=20*mm)
story = [Paragraph('NEXUS Interview Questions & Answers', styles['TitleNexus']), Paragraph('56 likely technical and project questions, with concise answers grounded in the current implementation.', styles['Subtitle'])]
for section, items in sections:
    first_question, first_answer = items[0]
    story.append(KeepTogether([
        Paragraph(section, styles['SectionNexus']),
        Paragraph(f'<b>Q.</b> {first_question}', styles['Question']),
        Paragraph(f'<b>Answer:</b> {first_answer}', styles['Answer'])
    ]))
    for question, answer in items[1:]:
        story.append(KeepTogether([Paragraph(f'<b>Q.</b> {question}', styles['Question']), Paragraph(f'<b>Answer:</b> {answer}', styles['Answer'])]))
story.append(Spacer(1, 5))
story.append(Paragraph('Practice tip: answer each question aloud in your own words. Be accurate about current behavior and frame unimplemented items as planned improvements.', styles['Footer']))
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT.resolve())
