"use client"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { Project } from "@/definitions"
import { UUID } from "crypto"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Members from "./Members"
import { ChevronLeft, Info, Logs, Settings, Shield, Users } from "lucide-react"
import { Settings as SettingsPage } from "./Settings"
import AuditLogs from "./AuditLogs"
import { projectsService } from "@/services/projects"
import { useActiveWorkspaceStore } from "@/store/store"
import Details from "./Details"

export const TAB_LISTS = [
  { id: "details", icon: Info, label: "Details" },
  { id: "members", icon: Users, label: "Members" },
  { id: "auditlogs", icon: Logs, label: "Audit Logs" },
  { id: "settings", icon: Settings, label: "Settings" },
]

const ProjectsPage = () => {
  const router = useRouter()
  const { activeWorkspace } = useActiveWorkspaceStore()
  const { id } = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchProject = async () => {
    if (!id || !activeWorkspace) return
    try {
      setLoading(true)
      const response = await projectsService.get(activeWorkspace.id, id as UUID)
      if (response.ok) {
        const data = await response.json()
        setProject(data)
      } else {
        const data = await response.json().catch(() => null)
        toast.add({
          type: "error",
          description: data?.errors?.message || "Unable to load project",
          priority: "high",
        })
        router.push("/projects")
      }
    } catch (error) {
      toast.add({
        type: "error",
        description: "Unable to load project",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProject()
  }, [id, activeWorkspace?.id])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Projects
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            {project ? (
              <>
                <h1 className="truncate text-2xl font-semibold tracking-tight">
                  {project.name}
                </h1>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  {project.description ||
                    "Manage details, members, roles and more."}
                </p>
              </>
            ) : (
              <>
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-4 w-80 max-w-full" />
              </>
            )}
          </div>

          {project && (
            <div className="flex items-center gap-2">
              <Badge variant={project.visibility as "PUBLIC" | "PRIVATE"}>
                {project.visibility}
              </Badge>
              <Badge
                variant={
                  project.status as
                    | "PENDING"
                    | "PROGRESS"
                    | "SUSPENDED"
                    | "COMPLETED"
                    | "CANCELLED"
                }
              >
                {project.status}
              </Badge>
            </div>
          )}
        </div>
      </div>

      {loading && !project ? (
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-muted-foreground"
        >
          <Spinner className="size-6 text-primary" />
          Loading project...
        </div>
      ) : (
        <Tabs defaultValue="details" className="w-full gap-6">
          <div className="-mx-1 overflow-x-auto px-1">
            <TabsList variant="line" className="w-max min-w-full justify-start">
              {TAB_LISTS.map((tab) => (
                <TabsTrigger value={tab.id} key={tab.id}>
                  <tab.icon />
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value="details">
            <Details project={project} />
          </TabsContent>

          <TabsContent value="members">
            <Members project={project} />
          </TabsContent>

          <TabsContent value="auditlogs">
            <AuditLogs project={project} />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsPage
              project={project}
              onUpdated={(updated: Project) => setProject(updated)}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
export default ProjectsPage
