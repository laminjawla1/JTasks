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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { FormErrors, Project, WorkspaceMember } from "@/definitions"
import { workspaceMemberService } from "@/services/workspaceMembers"
import { workspaceService } from "@/services/workspaces"
import { useActiveWorkspaceStore } from "@/store/store"
import { UUID } from "crypto"
import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"

// ASSUMPTION: align with your ProjectVisibility enum
const VISIBILITY_OPTIONS = [
  {
    value: "PRIVATE",
    label: "Private",
    description: "Only people added to the project can see it.",
  },
  {
    value: "PUBLIC",
    label: "Public",
    description: "Everyone in the workspace can see it.",
  },
]

export type ProjectVisibility = "PRIVATE" | "PUBLIC"

export interface CreateProject {
  name: string
  leadId: UUID
  startDate: Date
  endDate: Date | null
  visibility: ProjectVisibility
}

interface CreateProjectProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (project: Project) => void
  render?: React.ReactElement
}

const toDateInput = (date: Date | null) =>
  date ? date.toISOString().slice(0, 10) : undefined

const CreateProject = ({
  open,
  onOpenChange,
  onCreate,
}: CreateProjectProps) => {
  const { activeWorkspace } = useActiveWorkspaceStore()

  const [loading, setLoading] = useState(false)
  const [users, setUsers] = useState<
    { value: string; label: string }[] | null
  >()
  const [name, setName] = useState<string>("")
  const [leadId, setLeadId] = useState<UUID | null>()
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [visibility, setVisibility] = useState<ProjectVisibility>("PRIVATE")
  const [errors, setErrors] = useState<FormErrors>({})

  // The backend only accepts today or later for both dates
  const today = new Date().toISOString().slice(0, 10)

  const fetchMembers = async () => {
    try {
      setLoading(true)
      const response = await workspaceMemberService.getAll(
        activeWorkspace?.id as UUID
      )
      if (!response.ok) return
      const members = await response.json()
      setUsers(
        members.map((member: WorkspaceMember) => ({
          value: String(member.id),
          label: `${member.user.firstName} ${member.user.lastName}`,
        }))
      )
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    fetchMembers()
  }, [])

  const createProject = async () => {
    try {
      setLoading(true)
      setErrors({})
      const payload: CreateProject = {
        name: name,
        leadId: leadId as UUID,
        startDate: startDate as Date,
        endDate,
        visibility,
      }
      const response = await workspaceService.createProject(
        activeWorkspace?.id as UUID,
        payload
      )
      if (response.ok) {
        const project = await response.json()
        toast.add({
          type: "success",
          description: "Project created successfully",
        })
        onCreate?.(project)
      } else {
        const data = await response.json()
        if (data?.errors) setErrors(data.errors)
        else {
          toast.add({
            type: "error",
            description: data?.message || "Unable to create",
            priority: "high",
          })
        }
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const selectedVisibility = VISIBILITY_OPTIONS.find(
    (o) => o.value === visibility
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <form>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create project</DialogTitle>
            <DialogDescription>
              Create a new project here. Click save when you&apos;re done.
            </DialogDescription>
          </DialogHeader>

          {/* Only the fields scroll, so the header and footer always stay visible */}
          <div className="-mx-1 max-h-[60svh] overflow-y-auto px-1 py-1">
            <FieldGroup className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="workspace">
                  Project will be created in this workspace
                </FieldLabel>
                <Input
                  disabled
                  id="workspace"
                  name="workspace"
                  required
                  value={activeWorkspace?.name}
                />
              </Field>

              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                  id="name"
                  name="name"
                  placeholder="Project name"
                  required
                  minLength={3}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  aria-invalid={!!errors.name}
                />
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.leadId}>
                <FieldLabel htmlFor="leadId">Lead</FieldLabel>
                <Select
                  required
                  items={users || []}
                  value={leadId ? String(leadId) : null}
                  onValueChange={(value) => value && setLeadId(value as UUID)}
                  disabled={loading}
                >
                  <SelectTrigger
                    id="leadId"
                    aria-label="Lead"
                    aria-invalid={!!errors.leadId}
                    className="w-full"
                  >
                    <SelectValue placeholder="Select a lead" />
                  </SelectTrigger>
                  <SelectContent>
                    {users?.map((u) => (
                      <SelectItem key={u.value} value={u.value}>
                        {u.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.leadId && <FieldError>{errors.leadId}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.startDate}>
                <FieldLabel htmlFor="startDate">Start date</FieldLabel>
                <Input
                  required
                  id="startDate"
                  name="startDate"
                  type="date"
                  min={today}
                  onChange={(e) =>
                    setStartDate(
                      e.target.value ? new Date(e.target.value) : null
                    )
                  }
                  disabled={loading}
                  aria-invalid={!!errors.startDate}
                />
                {errors.startDate && (
                  <FieldError>{errors.startDate}</FieldError>
                )}
              </Field>

              <Field data-invalid={!!errors.endDate}>
                <FieldLabel htmlFor="endDate">
                  End date{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </FieldLabel>
                <Input
                  id="endDate"
                  name="endDate"
                  type="date"
                  min={toDateInput(startDate) ?? today}
                  disabled={loading}
                  onChange={(e) =>
                    setEndDate(e.target.value ? new Date(e.target.value) : null)
                  }
                  aria-invalid={!!errors.endDate}
                />
                {errors.endDate && <FieldError>{errors.endDate}</FieldError>}
              </Field>

              <Field
                className="sm:col-span-2"
                data-invalid={!!errors.visibility}
              >
                <FieldLabel htmlFor="visibility">Visibility</FieldLabel>
                <Select
                  items={VISIBILITY_OPTIONS}
                  value={visibility}
                  onValueChange={(value) =>
                    value && setVisibility(value as ProjectVisibility)
                  }
                  disabled={loading}
                >
                  <SelectTrigger
                    id="visibility"
                    aria-invalid={!!errors.visibility}
                    className="w-full"
                  >
                    <SelectValue placeholder="Select visibility" />
                  </SelectTrigger>
                  <SelectContent>
                    {VISIBILITY_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>
                  {selectedVisibility?.description}
                </FieldDescription>
                {errors.visibility && (
                  <FieldError>{errors.visibility}</FieldError>
                )}
              </Field>
            </FieldGroup>
          </div>

          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button
              disabled={loading || !name.trim() || !leadId || !startDate}
              type="submit"
              onClick={createProject}
            >
              {loading && <Loader2 className="animate-spin" />}
              Create project
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  )
}

export default CreateProject
