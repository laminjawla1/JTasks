"use client"

import { useEffect, useMemo, useState } from "react"
import { Globe, Loader2, Search, Trash2, UserPlus } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Project, ProjectMember, User, WorkspaceMember } from "@/definitions"
import AddProjectMember from "./AddProjectMember"
import { projectsService } from "@/services/projects"
import { useActiveWorkspaceStore } from "@/store/store"
import { formatTimestamp } from "@/utils"

const fullName = (user: User) => `${user.firstName} ${user.lastName}`

const initials = (user: User) =>
  `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()

const Members = ({ project }: { project: Project | null }) => {
  const [members, setMembers] = useState<WorkspaceMember[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState("")

  const { activeWorkspace } = useActiveWorkspaceStore()

  const [addOpen, setAddOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<ProjectMember | null>(null)
  const [removing, setRemoving] = useState(false)

  const isPrivate = project?.visibility === "PRIVATE"

  const fetchMembers = async () => {
    if (!project || !isPrivate || !activeWorkspace) return
    try {
      setLoading(true)
      const response = await projectsService.getMembers(
        activeWorkspace.id,
        project.id
      )
      if (response.ok) {
        const data = await response.json()
        setMembers(data)
      } else {
        const data = await response.json().catch(() => null)
        toast.add({
          type: "error",
          description: data?.errors?.message || "Unable to fetch members",
        })
      }
    } catch (error) {
      toast.add({
        type: "error",
        description: "Unable to fetch members",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMembers()
  }, [project?.id, project?.visibility])

  const removeMember = async () => {
    if (!project || !removeTarget || !activeWorkspace) return
    try {
      setRemoving(true)
      const response = await projectsService.removeMember(
        activeWorkspace.id,
        project.id,
        removeTarget.id
      )
      if (response.ok) {
        setMembers((prev) => prev.filter((m) => m.id !== removeTarget.id))
        setRemoveTarget(null)
        toast.add({
          type: "success",
          description: "Member removed successfully",
        })
      } else {
        const data = await response.json().catch(() => null)
        toast.add({
          type: "error",
          description: data?.errors?.message || "Unable to remove member",
          priority: "high",
        })
      }
    } catch (error) {
      console.error(error)
    } finally {
      setRemoving(false)
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return members
    return members.filter(
      (m) =>
        fullName(m.user).toLowerCase().includes(q) ||
        m.user.email?.toLowerCase().includes(q)
    )
  }, [members, search])

  if (!project) return

  if (!isPrivate) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
            <Globe className="size-6" />
          </span>
          <div className="space-y-1">
            <p className="text-lg font-semibold">This project is public</p>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Everyone in the workspace can see it, so you don&apos;t need to
              add members. Make the project private in Settings if you want to
              choose who has access.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      {addOpen && (
        <AddProjectMember
          project={project}
          members={members}
          open={addOpen}
          setOpen={setAddOpen}
          onAdded={fetchMembers}
        />
      )}

      {removeTarget && (
        <Dialog
          open={!!removeTarget}
          onOpenChange={(open) => !open && setRemoveTarget(null)}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Remove member</DialogTitle>
              <DialogDescription>
                Are you sure you want to remove{" "}
                <span className="font-medium text-foreground">
                  {fullName(removeTarget.user)}
                </span>{" "}
                from this project? They will lose access immediately.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline">Cancel</Button>} />
              <Button
                variant="destructive"
                disabled={removing}
                onClick={removeMember}
              >
                {removing && <Loader2 className="animate-spin" />}
                Remove
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            This project is private. Only the people listed here can access it.
          </CardDescription>
          <CardAction>
            <Button onClick={() => setAddOpen(true)}>
              <UserPlus />
              Add member
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              aria-label="Search members"
              className="pl-8"
            />
          </div>

          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="pl-4">Member</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="w-12 pr-4">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && members.length === 0 ? (
                  [0, 1, 2].map((i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={3} className="px-4 py-3">
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="h-32 text-center text-muted-foreground"
                    >
                      {members.length === 0
                        ? "No members yet. Add workspace members to give them access."
                        : "No members match your search."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((member) => {
                    const isLead = member.id === project.lead?.id
                    return (
                      <TableRow key={member.id}>
                        <TableCell className="pl-4">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>
                                {initials(member.user)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate font-medium">
                                  {fullName(member.user)}
                                </p>
                                {isLead && (
                                  <Badge variant="secondary">Lead</Badge>
                                )}
                              </div>
                              <p className="truncate text-xs text-muted-foreground">
                                {member.user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatTimestamp(member.createdAt, {
                            style: "relative",
                          })}
                        </TableCell>
                        <TableCell className="pr-4 text-right">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            disabled={isLead}
                            aria-label={`Remove ${fullName(member.user)} from this project`}
                            title={
                              isLead
                                ? "The project lead can't be removed"
                                : undefined
                            }
                            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setRemoveTarget(member)}
                          >
                            <Trash2 />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  )
}

export default Members
