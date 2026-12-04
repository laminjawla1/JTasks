"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, TriangleAlert } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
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
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { Project } from "@/definitions"
// ASSUMPTION: adapt to your real delete-project endpoint
import { projectsService } from "@/services/projects"
import { useActiveWorkspaceStore, useProjectsStore } from "@/store/store"

interface DeleteProjectProps {
  project: Project
  open: boolean
  setOpen: (state: boolean) => void
}

const DeleteProject = ({ project, open, setOpen }: DeleteProjectProps) => {
  const router = useRouter()
  const { activeWorkspace } = useActiveWorkspaceStore()
  const { projects, update } = useProjectsStore()
  const [loading, setLoading] = useState(false)
  const [confirmation, setConfirmation] = useState("")

  const confirmed = confirmation === project.name

  const destroy = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!confirmed || !activeWorkspace) return
    try {
      setLoading(true)
      const response = await projectsService.delete(
        activeWorkspace.id,
        project.id
      )
      if (response.ok) {
        update(projects.filter((p) => p.id !== project.id))
        toast.add({
          type: "success",
          description: "Project deleted successfully",
        })
        setOpen(false)
        router.push("/projects")
      } else {
        const data = await response.json().catch(() => null)
        toast.add({
          type: "error",
          description:
            data?.errors?.message ||
            data?.message ||
            "Unable to delete project",
          priority: "high",
        })
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={destroy} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Delete project</DialogTitle>
            <DialogDescription>
              This will permanently delete{" "}
              <span className="font-medium text-foreground">
                {project.name}
              </span>{" "}
              along with its boards and tasks.
            </DialogDescription>
          </DialogHeader>

          <Alert variant="destructive">
            <TriangleAlert />
            <AlertDescription>This action cannot be undone.</AlertDescription>
          </Alert>

          <Field>
            <FieldLabel htmlFor="confirmation">
              Type{" "}
              <span className="font-mono font-semibold">{project.name}</span> to
              confirm
            </FieldLabel>
            <Input
              id="confirmation"
              autoComplete="off"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              disabled={loading}
            />
          </Field>

          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button
              type="submit"
              variant="destructive"
              disabled={loading || !confirmed}
            >
              {loading && <Loader2 className="animate-spin" />}
              Delete project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteProject
