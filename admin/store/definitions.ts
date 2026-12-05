import { Project, User, Workspace, WorkspaceMember } from "@/definitions"

export interface AuthStore {
  token: string | null
  user: User | null
  login: (token: string, user: User) => void
  logout: () => void
  updateUser: (user: User) => void
}

export interface WorkspaceStore {
  workspaces: Workspace[]
  updateWorkspaces: (workspaces: Workspace[]) => void
}

export interface ActiveWorkspaceStore {
  activeWorkspace: Workspace | null
  setActiveWorkspace: (workspace: Workspace | null) => void
}

export interface ProjectStore {
  projects: Project[]
  updateProjects: (projects: Project[]) => void
}
