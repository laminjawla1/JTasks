"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2 } from "lucide-react"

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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { FormErrors, Project, User, WorkspaceMember } from "@/definitions"
import { workspaceMemberService } from "@/services/workspaceMembers"
import { useActiveWorkspaceStore } from "@/store/store"
import { UUID } from "crypto"
import { projectsService } from "@/services/projects"

interface AddProjectMemberProps {
  project: Project
  members: WorkspaceMember[]
  open: boolean
  setOpen: (state: boolean) => void
  onAdded: () => void
}

const AddProjectMember = ({
  project,
  members,
  open,
  setOpen,
  onAdded,
}: AddProjectMemberProps) => {
  const { activeWorkspace } = useActiveWorkspaceStore()

  const [workspaceMembers, setWorkspaceMembers] = useState<WorkspaceMember[]>(
    []
  )
  const [loadingMembers, setLoadingMembers] = useState(false)
  const [loading, setLoading] = useState(false)
  const [workspaceMemberId, setWorkspaceMemberId] = useState<string | null>(
    null
  )
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    const fetchWorkspaceMembers = async () => {
      if (!activeWorkspace) return
      try {
        setLoadingMembers(true)
        const response = await workspaceMemberService.getAll(
          activeWorkspace.id as UUID
        )
        if (response.ok) setWorkspaceMembers(await response.json())
      } catch (error) {
        toast.add({ type: "error", description: "Unable to fetch members" })
      } finally {
        setLoadingMembers(false)
      }
    }
    fetchWorkspaceMembers()
  }, [activeWorkspace?.id])

  const items = useMemo(() => {
    const existing = new Set(members.map((m) => m.id))
    return workspaceMembers
      .filter((m) => !existing.has(m.user.id))
      .map((m) => ({
        value: String(m.id),
        label: `${m.user.firstName} ${m.user.lastName} (${m.user.email})`,
      }))
  }, [workspaceMembers, members])

  const addMember = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!workspaceMemberId || !activeWorkspace) return
    try {
      setLoading(true)
      setErrors({})
      const response = await projectsService.addMember(
        activeWorkspace.id,
        project.id,
        {
          workspaceMemberId: workspaceMemberId as UUID,
        }
      )
      if (response.ok) {
        toast.add({
          type: "success",
          description: "Member added successfully",
        })
        onAdded()
        setOpen(false)
      } else {
        const data = await response.json().catch(() => null)
        console.log(data.errors.message)
        toast.add({
          type: "error",
          description: data.errors.message || "Unable to add member",
        })
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const nobodyLeft = !loadingMembers && items.length === 0

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={addMember} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add member</DialogTitle>
            <DialogDescription>
              Choose a workspace member to give access to{" "}
              <span className="font-medium text-foreground">
                {project.name}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            <Field
              data-invalid={!!(errors.workspaceMemberId || errors.memberId)}
            >
              <FieldLabel htmlFor="workspaceMemberId">
                Workspace member
              </FieldLabel>
              <Select
                items={items}
                value={workspaceMemberId}
                onValueChange={(value) => value && setWorkspaceMemberId(value)}
                disabled={loading || loadingMembers || nobodyLeft}
              >
                <SelectTrigger
                  id="workspaceMemberId"
                  aria-invalid={!!(errors.workspaceMemberId || errors.memberId)}
                  className="w-full"
                >
                  <SelectValue
                    placeholder={
                      loadingMembers ? "Loading members..." : "Select a member"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {items.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {nobodyLeft && (
                <FieldDescription>
                  Everyone in this workspace is already a member of this
                  project.
                </FieldDescription>
              )}
              {(errors.workspaceMemberId || errors.memberId) && (
                <FieldError>
                  {errors.workspaceMemberId || errors.memberId}
                </FieldError>
              )}
            </Field>
          </FieldGroup>

          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button disabled={loading || !workspaceMemberId} type="submit">
              {loading && <Loader2 className="animate-spin" />}
              Add member
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddProjectMember
