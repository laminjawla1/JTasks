import { UUID } from "crypto"

export interface BaseEntity {
  id: UUID
  createdAt: string
  updatedAt: string
}

export interface User extends BaseEntity {
  firstName: string
  lastName: string
  email: string
  emailVerified: boolean
  password: string
}

export interface AuthUser extends User {
  token: string
}

export interface Workspace extends BaseEntity {
  status: string
  name: string
  slug: string
  description: string
}

interface Privilege extends BaseEntity {
  name: string
}

export interface Role extends BaseEntity {
  name: string
  systemRole: boolean
  privileges: Privilege[]
}

export interface WorkspaceMember extends BaseEntity {
  user: User
  workspace: Workspace
  roles: Role[]
  status: string
}

export interface Project extends BaseEntity {
  name: string
  description: string
  lead: User
  workspace: Workspace
  status: string
  startDate: string
  endDate: string
  visibility: string
}

export interface WorkspaceInvitation extends BaseEntity {
  workspace: Workspace
  email: string
  expiresAt: string
  roles: Role[]
  status: string
}

export type FormErrors = Record<string, string>

export interface ProjectMember extends BaseEntity {
  user: User
}
