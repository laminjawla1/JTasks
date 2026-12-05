import { UUID } from "crypto"
import { apiRequest } from "../api"
import { CreateProject } from "@/app/(admin)/projects/CreateProject"

export const projectsService = {
  create: (workspaceId: UUID, data: CreateProject) =>
    apiRequest(`/workspaces/${workspaceId}/projects`, {
      method: "POST",
      body: data as unknown as BodyInit,
    }),

  getAll: (workspaceId: UUID) =>
    apiRequest(`/workspaces/${workspaceId}/projects`),

  get: (workspaceId: UUID, projectId: UUID) =>
    apiRequest(`/workspaces/${workspaceId}/projects/${projectId}`),

  getMembers: (workspaceId: UUID, projectId: UUID) =>
    apiRequest(`/workspaces/${workspaceId}/projects/${projectId}/members`),

  addMember: (
    workspaceId: UUID,
    projectId: UUID,
    data: { workspaceMemberId: UUID }
  ) =>
    apiRequest(`/workspaces/${workspaceId}/projects/${projectId}/members`, {
      method: "POST",
      body: data as unknown as BodyInit,
    }),
}
