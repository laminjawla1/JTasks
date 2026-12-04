"use client"

import { useEffect, useMemo, useState } from "react"
import { CircleAlert, Loader2 } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { projectsService } from "@/services/projects"
import { workspaceMemberService } from "@/services/workspaceMembers"
import { useActiveWorkspaceStore, useProjectsStore } from "@/store/store"
import { UUID } from "crypto"
import DeleteProject from "./DeleteProject"

const VISIBILITIES = [
  {
    value: "PRIVATE",
    label: "Private",
    description: "Only the members you add can see this project.",
  },
  {
    value: "PUBLIC",
    label: "Public",
    description: "Everyone in the workspace can see this project.",
  },
]

const toDateInput = (value?: string | Date | null) =>
  value ? new Date(value).toISOString().slice(0, 10) : ""

interface SettingsProps {
  project: Project | null
  onUpdated?: (project: Project) => void
}

export const Settings = ({ project, onUpdated }: SettingsProps) => {
  const { activeWorkspace } = useActiveWorkspaceStore()
  const { projects, update } = useProjectsStore()

  const [name, setName] = useState(project?.name ?? "")
  const [leadId, setLeadId] = useState<string | null>(null)
  const [startDate, setStartDate] = useState(toDateInput(project?.startDate))
  const [endDate, setEndDate] = useState(toDateInput(project?.endDate))
  const [visibility, setVisibility] = useState<string>(
    project?.visibility ?? "PRIVATE"
  )
  const [workspaceMembers, setWorkspaceMembers] = useState<WorkspaceMember[]>(
    []
  )
  const [loadingMembers, setLoadingMembers] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    const fetchMembers = async () => {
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
    fetchMembers()
  }, [activeWorkspace?.id])

  const leadItems = useMemo(
    () =>
      workspaceMembers.map((m) => ({
        value: String(m.id),
        label: `${m.user.firstName} ${m.user.lastName}`,
      })),
    [workspaceMembers]
  )

  const currentLeadId = useMemo(() => {
    const lead = workspaceMembers.find((m) => m.user.id === project?.lead?.id)
    return lead ? String(lead.id) : null
  }, [workspaceMembers, project?.lead?.id])

  useEffect(() => {
    if (leadId === null && currentLeadId) setLeadId(currentLeadId)
  }, [currentLeadId])

  if (!project) return

  const dirty =
    name.trim() !== project.name ||
    (leadId !== null && leadId !== currentLeadId) ||
    startDate !== toDateInput(project.startDate) ||
    endDate !== toDateInput(project.endDate) ||
    visibility !== project.visibility

  const reset = () => {
    setName(project.name)
    setLeadId(currentLeadId)
    setStartDate(toDateInput(project.startDate))
    setEndDate(toDateInput(project.endDate))
    setVisibility(project.visibility)
    setErrors({})
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!activeWorkspace) return
    try {
      setSaving(true)
      setErrors({})
      const response = await projectsService.update(
        activeWorkspace.id,
        project.id,
        {
          name,
          leadId,
          startDate,
          endDate: endDate || null,
          visibility,
        }
      )
      if (response.ok) {
        const updated = await response.json()
        toast.add({
          type: "success",
          description: "Project updated successfully",
        })
        update(projects.map((p) => (p.id === updated.id ? updated : p)))
        onUpdated?.(updated)
      } else {
        const data = await response.json().catch(() => null)
        if (data?.errors) setErrors(data.errors)
        else {
          toast.add({
            type: "error",
            description: data?.message || "Unable to update project",
            priority: "high",
          })
        }
      }
    } catch (error) {
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {deleteOpen && (
        <DeleteProject
          project={project}
          open={deleteOpen}
          setOpen={setDeleteOpen}
        />
      )}

      <div className="space-y-6">
        {/* General */}
        <Card>
          <form onSubmit={save} className="contents">
            <CardHeader>
              <CardTitle>General</CardTitle>
              <CardDescription>
                Update the details of this project.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {errors?.message && (
                <Alert variant="destructive" className="max-w-2xl">
                  <CircleAlert />
                  <AlertTitle>Failed to update project</AlertTitle>
                  <AlertDescription>{errors.message}</AlertDescription>
                </Alert>
              )}

              <FieldGroup className="grid max-w-2xl gap-x-4 gap-y-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.name}>
                  <FieldLabel htmlFor="name">Project name</FieldLabel>
                  <Input
                    id="name"
                    name="name"
                    required
                    minLength={3}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={saving}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && <FieldError>{errors.name}</FieldError>}
                </Field>

                <Field data-invalid={!!errors.leadId}>
                  <FieldLabel htmlFor="leadId">Project lead</FieldLabel>
                  <Select
                    items={leadItems}
                    value={leadId}
                    onValueChange={(value) => value && setLeadId(value)}
                    disabled={saving || loadingMembers}
                  >
                    <SelectTrigger
                      id="leadId"
                      aria-invalid={!!errors.leadId}
                      className="w-full"
                    >
                      <SelectValue
                        placeholder={
                          loadingMembers
                            ? "Loading members..."
                            : "Select a lead"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {leadItems.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.leadId && <FieldError>{errors.leadId}</FieldError>}
                </Field>

                <Field data-invalid={!!errors.startDate}>
                  <FieldLabel htmlFor="startDate">Start date</FieldLabel>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    disabled={saving}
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
                    min={startDate || undefined}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    disabled={saving}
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
                    items={VISIBILITIES}
                    value={visibility}
                    onValueChange={(value) => value && setVisibility(value)}
                    disabled={saving}
                  >
                    <SelectTrigger
                      id="visibility"
                      aria-invalid={!!errors.visibility}
                      className="w-full"
                    >
                      <SelectValue placeholder="Select visibility" />
                    </SelectTrigger>
                    <SelectContent>
                      {VISIBILITIES.map((v) => (
                        <SelectItem key={v.value} value={v.value}>
                          {v.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    {
                      VISIBILITIES.find((v) => v.value === visibility)
                        ?.description
                    }
                  </FieldDescription>
                  {errors.visibility && (
                    <FieldError>{errors.visibility}</FieldError>
                  )}
                </Field>
              </FieldGroup>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                disabled={saving || !dirty}
                onClick={reset}
              >
                Reset
              </Button>
              <Button type="submit" disabled={saving || !dirty}>
                {saving && <Loader2 className="animate-spin" />}
                Save changes
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Danger zone */}
        <Card className="ring-destructive/30">
          <CardHeader>
            <CardTitle className="text-destructive">Danger zone</CardTitle>
            <CardDescription>
              These actions are sensitive. Please be careful.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium">Delete project</p>
                <p className="text-sm text-muted-foreground">
                  Permanently delete this project and its boards and tasks. This
                  can&apos;t be undone.
                </p>
              </div>
              <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                Delete project
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default Settings
