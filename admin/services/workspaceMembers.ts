import { WorkspaceMember } from "@/definitions"
import { apiRequest } from "../api"
import { UUID } from "crypto"

export const workspaceMemberService = {
  getAll: (workspaceId: UUID) =>
    apiRequest(`/workspaces/${workspaceId}/members`),

  inviteMember: (workspaceId: UUID, data: { email: string; roleIds: UUID[] }) =>
    apiRequest(`/workspaces/${workspaceId}/members/invitations`, {
      method: "POST",
      body: data as unknown as BodyInit,
    }),

  getInvitations: (workspaceId: UUID) =>
    apiRequest(`/workspaces/${workspaceId}/members/invitations`),

  getInvitation: (workspaceId: UUID, token: string) =>
    apiRequest(`/workspaces/${workspaceId}/members/invitations/${token}`),

  acceptInvitation: (workspaceId: UUID, token: string) =>
    apiRequest(
      `/workspaces/${workspaceId}/members/invitations/${token}/accept`,
      {
        method: "PATCH",
      }
    ),

  declineInvitation: (workspaceId: UUID, token: string) =>
    apiRequest(
      `/workspaces/${workspaceId}/members/invitations/${token}/decline`,
      {
        method: "PATCH",
      }
    ),

  revokeInvitation: (workspaceId: UUID, invitationId: UUID) =>
    apiRequest(
      `/workspaces/${workspaceId}/members/invitations/${invitationId}`,
      {
        method: "PATCH",
      }
    ),

  removeMember: (workspaceId: UUID, workspaceMemberId: UUID) =>
    apiRequest(`/workspaces/${workspaceId}/members/${workspaceMemberId}`, {
      method: "DELETE",
    }),

  updateMembership: (
    workspaceId: UUID,
    memberId: UUID,
    data: { roleIds: UUID[]; status: WorkspaceMember["status"] }
  ) =>
    apiRequest(`/workspaces/${workspaceId}/members/${memberId}`, {
      method: "PATCH",
      body: data as unknown as BodyInit,
    }),

  updateMemberRole: (
    workspaceId: UUID,
    workspaceMemberId: UUID,
    data: { roleIds: UUID[] }
  ) =>
    apiRequest(
      `/workspaces/${workspaceId}/members/${workspaceMemberId}/update-role`,
      {
        body: data as unknown as BodyInit,
      }
    ),
}
