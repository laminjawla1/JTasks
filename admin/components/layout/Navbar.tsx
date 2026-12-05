"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { User } from "lucide-react"
import {
  useActiveWorkspaceStore,
  useProjectsStore,
  userAuthStore,
  useWorkspaceStore,
} from "@/store/store"
import { useContextStore } from "@/store/contextStore"
import { UUID } from "crypto"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { workspaceService } from "@/services/workspaces"
import { Workspace } from "@/definitions"
import { projectsService } from "@/services/projects"
import { toast } from "@/components/ui/toast"

const Navbar = () => {
  const user = userAuthStore((s) => s.user)
  const { activeWorkspace, setActiveWorkspace } = useActiveWorkspaceStore()
  const setProject = useContextStore((s) => s.setProject)
  const storedProjectId = useContextStore((s) =>
    activeWorkspace ? s.projectByWorkspace[activeWorkspace.id] : undefined
  )
  const { projects, updateProjects } = useProjectsStore()
  const [loading, setLoading] = useState(false)

  const { workspaces } = useWorkspaceStore()
  const firstWorkspace = workspaces[0]

  useEffect(() => {
    if (!activeWorkspace && firstWorkspace) setActiveWorkspace(firstWorkspace)
  }, [activeWorkspace, firstWorkspace, setActiveWorkspace])

  const projectExists = !!projects?.some(
    (p) => String(p.id) === storedProjectId
  )
  const projectId = projectExists ? storedProjectId! : null

  useEffect(() => {
    if (!activeWorkspace) return

    let cancelled = false
    setLoading(true)

    ;(async () => {
      try {
        if (projects && projects.length > 0) return
        const response = await projectsService.getAll(activeWorkspace.id)
        if (response.ok && !cancelled) {
          const data = await response.json()
          updateProjects(data)
        } else {
          const data = await response.json()
          toast.add({
            type: "error",
            description: data?.errors.message,
            priority: "high",
          })
        }
      } catch (error) {
        console.error("Error fetching projects:", error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [activeWorkspace])

  // Forget a remembered project that no longer exists (deleted, access removed)
  useEffect(() => {
    if (activeWorkspace && projects && storedProjectId && !projectExists) {
      setProject(activeWorkspace.id, null)
    }
  }, [activeWorkspace, projects, storedProjectId, projectExists, setProject])

  // Base UI's Select needs value -> label pairs to show the selected name
  const workspaceItems = workspaces.map((w) => ({
    value: String(w.id),
    label: w.name,
  }))
  const projectItems =
    projects?.map((p) => ({ value: String(p.id), label: p.name })) ?? []

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background px-4">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <Separator orientation="vertical" className="mr-1 h-5" />

        <Select
          items={workspaceItems}
          value={activeWorkspace ? String(activeWorkspace.id) : null}
          onValueChange={(value) =>
            value &&
            setActiveWorkspace(
              workspaces.find((w) => w.id === value) as Workspace
            )
          }
        >
          <SelectTrigger aria-label="Workspace" className="min-w-40">
            <SelectValue placeholder="Select a workspace" />
          </SelectTrigger>
          <SelectContent>
            {workspaceItems.map((w) => (
              <SelectItem key={w.value} value={w.value}>
                {w.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {activeWorkspace && (
          <>
            <span aria-hidden className="text-muted-foreground">
              /
            </span>
            {projects && projects.length === 0 ? (
              <Button
                variant="link"
                nativeButton={false}
                render={
                  <Link
                    href={`/projects?create=true&workspace=${activeWorkspace.id}`}
                  />
                }
              >
                + Create a project
              </Button>
            ) : (
              <Select
                items={projectItems}
                value={projectId}
                disabled={loading}
                onValueChange={(value) =>
                  value && setProject(activeWorkspace.id, value as UUID)
                }
              >
                <SelectTrigger aria-label="Project" className="min-w-40">
                  <SelectValue
                    placeholder={
                      loading ? "Loading projects..." : "Select a project"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {projectItems.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-full bg-muted text-muted-foreground">
          <User className="size-4" />
        </span>
        <div className="text-sm">
          {user ? `${user.firstName} ${user.lastName}` : "\u00A0"}
        </div>
      </div>
    </header>
  )
}

export default Navbar
