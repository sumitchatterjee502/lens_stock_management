# Lens Manufacturing API Documentation

## Base URL
```
http://localhost:3000
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## 1. Health Check

### GET /
Get basic API health status.

**Authentication:** None

**Response:**
```json
{
  "status": "ok",
  "name": "Lens Manufacturing API",
  "version": "1.0.0",
  "timestamp": "2026-01-16T10:00:00.000Z"
}
```

### GET /health
Get detailed health status including database connection.

**Authentication:** None

**Response:**
```json
{
  "status": "ok",
  "name": "Lens Manufacturing API",
  "version": "1.0.0",
  "database": {
    "status": "up",
    "message": "MySQL connection is healthy",
    "timestamp": "2026-01-16T10:00:00.000Z"
  },
  "timestamp": "2026-01-16T10:00:00.000Z"
}
```

---

## 2. Authentication

### POST /admin/auth/login
Authenticate admin user and get access token.

**Authentication:** None

**Request Body:**
```json
{
  "email": "admin@lensmanufacturing.com",
  "password": "Admin@123"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | Yes | Valid email address |
| password | string | Yes | Minimum 6 characters |

**Response (200 OK):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": 1,
    "email": "admin@lensmanufacturing.com"
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "statusCode": 401,
  "message": "Invalid email or password",
  "error": "Unauthorized"
}
```

---

### GET /admin/auth/profile
Get current admin profile with roles and permissions.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "id": 1,
  "email": "admin@lensmanufacturing.com",
  "isActive": true,
  "createdAt": "2026-01-15T12:00:00.000Z",
  "updatedAt": "2026-01-15T12:00:00.000Z",
  "roles": [
    {
      "id": 1,
      "name": "super_admin",
      "description": "Super Administrator with full access",
      "permissions": [
        {
          "id": 1,
          "name": "admin:create",
          "module": "admin",
          "action": "create"
        }
      ]
    }
  ]
}
```

---

## 3. Admin Management

### POST /admin/admins
Create a new sub-admin.

**Authentication:** Required
**Required Role:** `super_admin`
**Required Permission:** `admin:create`

**Request Body:**
```json
{
  "email": "subadmin@example.com",
  "password": "SecurePass123",
  "roleIds": [2, 3]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | Yes | Valid unique email address |
| password | string | Yes | Minimum 6 characters |
| roleIds | number[] | No | Array of role IDs to assign |

**Response (201 Created):**
```json
{
  "id": 2,
  "email": "subadmin@example.com",
  "isActive": true,
  "createdAt": "2026-01-16T10:00:00.000Z",
  "updatedAt": "2026-01-16T10:00:00.000Z",
  "roles": [
    {
      "id": 2,
      "name": "admin",
      "description": "Administrator with limited access"
    }
  ]
}
```

**Error Response (409 Conflict):**
```json
{
  "statusCode": 409,
  "message": "Email already exists",
  "error": "Conflict"
}
```

---

### GET /admin/admins
Get list of all admins.

**Authentication:** Required
**Required Permission:** `admin:read`

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "email": "admin@lensmanufacturing.com",
    "isActive": true,
    "createdAt": "2026-01-15T12:00:00.000Z",
    "updatedAt": "2026-01-15T12:00:00.000Z",
    "roles": [
      {
        "id": 1,
        "name": "super_admin",
        "description": "Super Administrator with full access"
      }
    ]
  },
  {
    "id": 2,
    "email": "subadmin@example.com",
    "isActive": true,
    "createdAt": "2026-01-16T10:00:00.000Z",
    "updatedAt": "2026-01-16T10:00:00.000Z",
    "roles": [
      {
        "id": 3,
        "name": "sub_admin",
        "description": "Sub Administrator with restricted access"
      }
    ]
  }
]
```

---

### GET /admin/admins/:id
Get admin details by ID.

**Authentication:** Required
**Required Permission:** `admin:read`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Admin ID |

**Response (200 OK):**
```json
{
  "id": 2,
  "email": "subadmin@example.com",
  "isActive": true,
  "createdAt": "2026-01-16T10:00:00.000Z",
  "updatedAt": "2026-01-16T10:00:00.000Z",
  "roles": [
    {
      "id": 3,
      "name": "sub_admin",
      "description": "Sub Administrator with restricted access",
      "permissions": [
        {
          "id": 11,
          "name": "dashboard:view",
          "module": "dashboard",
          "action": "view"
        }
      ]
    }
  ]
}
```

**Error Response (404 Not Found):**
```json
{
  "statusCode": 404,
  "message": "Admin not found",
  "error": "Not Found"
}
```

---

### PUT /admin/admins/:id
Update admin details.

**Authentication:** Required
**Required Role:** `super_admin`
**Required Permission:** `admin:update`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Admin ID |

**Request Body:**
```json
{
  "email": "newemail@example.com",
  "password": "NewPassword123",
  "isActive": false
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | No | New email address |
| password | string | No | New password (min 6 chars) |
| isActive | boolean | No | Active status |

**Response (200 OK):**
```json
{
  "id": 2,
  "email": "newemail@example.com",
  "isActive": false,
  "createdAt": "2026-01-16T10:00:00.000Z",
  "updatedAt": "2026-01-16T11:00:00.000Z",
  "roles": []
}
```

---

### DELETE /admin/admins/:id
Delete an admin.

**Authentication:** Required
**Required Role:** `super_admin`
**Required Permission:** `admin:delete`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Admin ID |

**Response (204 No Content):**
No response body.

**Error Response (400 Bad Request):**
```json
{
  "statusCode": 400,
  "message": "Cannot delete the last super admin",
  "error": "Bad Request"
}
```

---

### PUT /admin/admins/:id/roles
Assign roles to an admin.

**Authentication:** Required
**Required Role:** `super_admin`
**Required Permission:** `admin:update`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Admin ID |

**Request Body:**
```json
{
  "roleIds": [2, 3]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| roleIds | number[] | Yes | Array of role IDs (replaces existing roles) |

**Response (200 OK):**
```json
{
  "id": 2,
  "email": "subadmin@example.com",
  "isActive": true,
  "createdAt": "2026-01-16T10:00:00.000Z",
  "updatedAt": "2026-01-16T11:00:00.000Z",
  "roles": [
    {
      "id": 2,
      "name": "admin",
      "description": "Administrator with limited access"
    },
    {
      "id": 3,
      "name": "sub_admin",
      "description": "Sub Administrator with restricted access"
    }
  ]
}
```

---

## 4. Role Management

### POST /admin/roles
Create a new role.

**Authentication:** Required
**Required Role:** `super_admin`
**Required Permission:** `role:create`

**Request Body:**
```json
{
  "name": "content_manager",
  "description": "Can manage content and articles",
  "isActive": true,
  "permissionIds": [11, 12, 13]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Unique role name (max 50 chars) |
| description | string | No | Role description (max 255 chars) |
| isActive | boolean | No | Active status (default: true) |
| permissionIds | number[] | No | Array of permission IDs to assign |

**Response (201 Created):**
```json
{
  "id": 4,
  "name": "content_manager",
  "description": "Can manage content and articles",
  "isActive": true,
  "createdAt": "2026-01-16T10:00:00.000Z",
  "updatedAt": "2026-01-16T10:00:00.000Z",
  "permissions": [
    {
      "id": 11,
      "name": "dashboard:view",
      "module": "dashboard",
      "action": "view",
      "description": "View dashboard"
    }
  ]
}
```

---

### GET /admin/roles
Get list of all roles with their permissions.

**Authentication:** Required
**Required Permission:** `role:read`

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "super_admin",
    "description": "Super Administrator with full access",
    "isActive": true,
    "createdAt": "2026-01-15T12:00:00.000Z",
    "updatedAt": "2026-01-15T12:00:00.000Z",
    "permissions": [
      {
        "id": 1,
        "name": "admin:create",
        "module": "admin",
        "action": "create",
        "description": "Create admin users"
      }
    ]
  },
  {
    "id": 2,
    "name": "admin",
    "description": "Administrator with limited access",
    "isActive": true,
    "createdAt": "2026-01-15T12:00:00.000Z",
    "updatedAt": "2026-01-15T12:00:00.000Z",
    "permissions": []
  }
]
```

---

### GET /admin/roles/:id
Get role details by ID.

**Authentication:** Required
**Required Permission:** `role:read`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Role ID |

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "super_admin",
  "description": "Super Administrator with full access",
  "isActive": true,
  "createdAt": "2026-01-15T12:00:00.000Z",
  "updatedAt": "2026-01-15T12:00:00.000Z",
  "permissions": [
    {
      "id": 1,
      "name": "admin:create",
      "module": "admin",
      "action": "create",
      "description": "Create admin users"
    }
  ]
}
```

---

### PUT /admin/roles/:id
Update a role.

**Authentication:** Required
**Required Role:** `super_admin`
**Required Permission:** `role:update`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Role ID |

**Request Body:**
```json
{
  "name": "updated_role_name",
  "description": "Updated description",
  "isActive": false
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | No | New role name |
| description | string | No | New description |
| isActive | boolean | No | Active status |

**Response (200 OK):**
```json
{
  "id": 4,
  "name": "updated_role_name",
  "description": "Updated description",
  "isActive": false,
  "createdAt": "2026-01-16T10:00:00.000Z",
  "updatedAt": "2026-01-16T11:00:00.000Z",
  "permissions": []
}
```

**Error Response (400 Bad Request):**
```json
{
  "statusCode": 400,
  "message": "Cannot rename system roles",
  "error": "Bad Request"
}
```

---

### DELETE /admin/roles/:id
Delete a role.

**Authentication:** Required
**Required Role:** `super_admin`
**Required Permission:** `role:delete`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Role ID |

**Response (204 No Content):**
No response body.

**Error Response (400 Bad Request):**
```json
{
  "statusCode": 400,
  "message": "Cannot delete system roles",
  "error": "Bad Request"
}
```

```json
{
  "statusCode": 400,
  "message": "Cannot delete role that is assigned to admins. Remove role assignments first.",
  "error": "Bad Request"
}
```

---

### PUT /admin/roles/:id/permissions
Assign permissions to a role.

**Authentication:** Required
**Required Role:** `super_admin`
**Required Permission:** `permission:assign`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Role ID |

**Request Body:**
```json
{
  "permissionIds": [1, 2, 3, 4, 5]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| permissionIds | number[] | Yes | Array of permission IDs (replaces existing) |

**Response (200 OK):**
```json
{
  "id": 2,
  "name": "admin",
  "description": "Administrator with limited access",
  "isActive": true,
  "createdAt": "2026-01-15T12:00:00.000Z",
  "updatedAt": "2026-01-16T11:00:00.000Z",
  "permissions": [
    {
      "id": 1,
      "name": "admin:create",
      "module": "admin",
      "action": "create",
      "description": "Create admin users"
    },
    {
      "id": 2,
      "name": "admin:read",
      "module": "admin",
      "action": "read",
      "description": "View admin users"
    }
  ]
}
```

---

## 5. Permission Management

### POST /admin/permissions
Create a new permission.

**Authentication:** Required
**Required Role:** `super_admin`

**Request Body:**
```json
{
  "name": "product:create",
  "module": "product",
  "action": "create",
  "description": "Create new products"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Unique permission name (max 100 chars) |
| module | string | Yes | Module name (max 50 chars) |
| action | string | Yes | Action name (max 50 chars) |
| description | string | No | Permission description (max 255 chars) |

**Response (201 Created):**
```json
{
  "id": 15,
  "name": "product:create",
  "module": "product",
  "action": "create",
  "description": "Create new products",
  "createdAt": "2026-01-16T10:00:00.000Z",
  "updatedAt": "2026-01-16T10:00:00.000Z"
}
```

---

### GET /admin/permissions
Get list of all permissions.

**Authentication:** Required
**Required Permission:** `permission:read`

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "admin:create",
    "module": "admin",
    "action": "create",
    "description": "Create admin users",
    "createdAt": "2026-01-15T12:00:00.000Z",
    "updatedAt": "2026-01-15T12:00:00.000Z"
  },
  {
    "id": 2,
    "name": "admin:read",
    "module": "admin",
    "action": "read",
    "description": "View admin users",
    "createdAt": "2026-01-15T12:00:00.000Z",
    "updatedAt": "2026-01-15T12:00:00.000Z"
  }
]
```

---

### GET /admin/permissions/grouped
Get permissions grouped by module.

**Authentication:** Required
**Required Permission:** `permission:read`

**Response (200 OK):**
```json
{
  "admin": [
    {
      "id": 1,
      "name": "admin:create",
      "module": "admin",
      "action": "create",
      "description": "Create admin users"
    },
    {
      "id": 2,
      "name": "admin:read",
      "module": "admin",
      "action": "read",
      "description": "View admin users"
    }
  ],
  "role": [
    {
      "id": 5,
      "name": "role:create",
      "module": "role",
      "action": "create",
      "description": "Create roles"
    }
  ],
  "dashboard": [
    {
      "id": 11,
      "name": "dashboard:view",
      "module": "dashboard",
      "action": "view",
      "description": "View dashboard"
    }
  ]
}
```

---

### GET /admin/permissions/:id
Get permission details by ID.

**Authentication:** Required
**Required Permission:** `permission:read`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Permission ID |

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "admin:create",
  "module": "admin",
  "action": "create",
  "description": "Create admin users",
  "createdAt": "2026-01-15T12:00:00.000Z",
  "updatedAt": "2026-01-15T12:00:00.000Z"
}
```

---

### DELETE /admin/permissions/:id
Delete a permission.

**Authentication:** Required
**Required Role:** `super_admin`

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Permission ID |

**Response (204 No Content):**
No response body.

---

## Error Responses

### Common Error Formats

**400 Bad Request:**
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

**401 Unauthorized:**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

**403 Forbidden:**
```json
{
  "statusCode": 403,
  "message": "Access denied: Required roles [super_admin]",
  "error": "Forbidden"
}
```

**404 Not Found:**
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

**409 Conflict:**
```json
{
  "statusCode": 409,
  "message": "Resource already exists",
  "error": "Conflict"
}
```

---

## Default Roles & Permissions

### Roles

| ID | Name | Description |
|----|------|-------------|
| 1 | super_admin | Super Administrator with full access |
| 2 | admin | Administrator with limited access |
| 3 | sub_admin | Sub Administrator with restricted access |

### Permissions

| Module | Permissions |
|--------|-------------|
| admin | admin:create, admin:read, admin:update, admin:delete |
| role | role:create, role:read, role:update, role:delete |
| permission | permission:read, permission:assign |
| dashboard | dashboard:view |
| settings | settings:read, settings:update |

### Role-Permission Mapping

| Role | Permissions |
|------|-------------|
| super_admin | All permissions |
| admin | admin:read, admin:update, role:read, permission:read, dashboard:view, settings:read, settings:update |
| sub_admin | dashboard:view, settings:read |

---

## Setup Commands

```bash
# Install dependencies
npm install

# Run migrations
npx sequelize-cli db:migrate

# Run seeders
npx sequelize-cli db:seed:all

# Start development server
npm run start:dev

# Build for production
npm run build

# Start production server
npm run start:prod
```

---

## Default Admin Credentials

```
Email: admin@lensmanufacturing.com
Password: Admin@123
```
