"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { Workspace, WorkspaceInvitation } from "@/definitions"
import { Ban, Loader2, Lock, Search, UserPlus } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { RoleOption } from "./RoleMultiSelect"
import { workspaceService } from "@/services/workspaces"
import InviteMember from "./InviteMember"
import { Badge } from "@/components/ui/badge"
import { workspaceMemberService } from "@/services/workspaceMembers"

interface WorkspaceInvitationsProps {
  workspace: Workspace
  roles: RoleOption[]
  open: boolean
  setOpen: (state: boolean) => void
}

const formatDate = (value: string | Date) =>
  new Date(value).toLocaleDateString()

const WorkspaceInvitations = ({
  workspace,
  roles,
  open,
  setOpen,
}: WorkspaceInvitationsProps) => {
  const [inviteOpen, setInviteOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState("")
  const [invitations, setInvitations] = useState<WorkspaceInvitation[]>([])
  const [revokeTarget, setRevokeTarget] = useState<WorkspaceInvitation | null>(
    null
  )
  const [revoking, setRevoking] = useState(false)

  const fetchInvitations = async () => {
    if (!workspace) return
    try {
      setLoading(true)
      const response = await workspaceMemberService.getInvitations(workspace.id)
      if (response.ok) {
        const data = await response.json()
        setInvitations(data)
      }
    } catch (error) {
      toast.add({
        type: "error",
        description: "Unable to fetch invitations",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInvitations()
  }, [workspace?.id])

  // ASSUMPTION: adapt to your real revoke-invitation endpoint
  const revokeInvitation = async () => {
    if (!workspace || !revokeTarget) return
    try {
      setRevoking(true)
      const response = await workspaceMemberService.revokeInvitation(
        workspace.id,
        revokeTarget.id
      )
      if (response.ok) {
        toast.add({
          type: "success",
          description: `Invitation to ${revokeTarget.email} revoked`,
        })
        setRevokeTarget(null)
        fetchInvitations()
      } else {
        const data = await response.json().catch(() => null)
        toast.add({
          type: "error",
          description: data?.errors.message || "Unable to revoke invitation",
          priority: "high",
        })
      }
    } catch (error) {
      console.error(error)
    } finally {
      setRevoking(false)
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return invitations
    return invitations.filter(
      (i) =>
        i.email.toLowerCase().includes(q) || i.status.toLowerCase().includes(q)
    )
  }, [invitations, search])

  if (!workspace) return

  return (
    <>
      {inviteOpen && (
        <InviteMember
          workspaceId={workspace.id}
          roles={roles}
          open={inviteOpen}
          setOpen={setInviteOpen}
          onInvited={fetchInvitations}
        />
      )}

      {revokeTarget && (
        <Dialog
          open={!!revokeTarget}
          onOpenChange={(open) => !open && setRevokeTarget(null)}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Revoke invitation</DialogTitle>
              <DialogDescription>
                Are you sure you want to revoke the invitation sent to{" "}
                <span className="font-medium text-foreground">
                  {revokeTarget.email}
                </span>
                ? They will no longer be able to use it to join this workspace.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline">Cancel</Button>} />
              <Button
                variant="destructive"
                disabled={revoking}
                onClick={revokeInvitation}
              >
                {revoking && <Loader2 className="animate-spin" />}
                Revoke
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Invitations</DialogTitle>
            <DialogDescription>
              Track the invitations sent for this workspace and send new ones.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by email or status"
                aria-label="Search invitations"
                className="pl-8"
              />
            </div>
            <Button onClick={() => setInviteOpen(true)}>
              <UserPlus />
              Invite member
            </Button>
          </div>

          {/* Only the table scrolls, so the header and footer stay visible */}
          <div className="max-h-[50svh] overflow-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="pl-4">Invitee</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-4 text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && invitations.length === 0 ? (
                  [0, 1, 2].map((i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={5} className="px-4 py-3">
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-32 text-center text-muted-foreground"
                    >
                      {invitations.length === 0
                        ? "No invitations yet. Invite someone to get started."
                        : "No invitations match your search."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((invitation) => (
                    <TableRow key={invitation.id}>
                      <TableCell className="pl-4">
                        <p className="font-medium">{invitation.email}</p>
                        <p className="text-xs text-muted-foreground">
                          Sent {formatDate(invitation.createdAt)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {invitation.roles?.length ? (
                            invitation.roles.map((r) => (
                              <Badge key={r.id} variant="secondary">
                                {r.systemRole && <Lock />}
                                {r.name}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              No role
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(invitation.expiresAt)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            invitation.status as
                              | "PENDING"
                              | "ACCEPTED"
                              | "EXPIRED"
                              | "DECLINED"
                              | "REVOKED"
                          }
                        >
                          {invitation.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        {/* Only pending invitations can be revoked */}
                        {invitation.status === "PENDING" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            aria-label={`Revoke invitation for ${invitation.email}`}
                            onClick={() => setRevokeTarget(invitation)}
                          >
                            <Ban />
                            Revoke
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <DialogFooter>
            <DialogClose render={<Button variant="outline">Close</Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default WorkspaceInvitations
