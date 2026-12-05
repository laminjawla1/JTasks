"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { CalendarDays, Plus } from "lucide-react"
import CreateProject from "./CreateProject"
import { useState } from "react"
import { Project, User as JtasksUser } from "@/definitions"
import { useProjectsStore } from "@/store/store"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { formatTimestamp } from "@/utils"

const Projects = () => {
  const { projects, updateProjects } = useProjectsStore()
  const [createProject, setCreateProject] = useState(false)

  const fullName = (user: JtasksUser) => `${user.firstName} ${user.lastName}`
  const initials = (user: JtasksUser) =>
    `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()

  return (
    <>
      {createProject && (
        <CreateProject
          open={createProject}
          onOpenChange={setCreateProject}
          onCreate={(project: Project) => {
            setCreateProject(false)
            updateProjects([project, ...projects])
          }}
        />
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <Button onClick={() => setCreateProject(true)}>
            <Plus />
            New Project
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="h-full transition hover:shadow-lg hover:shadow-primary/5 hover:ring-primary/40">
                <CardHeader>
                  <CardTitle className="truncate">{project.name}</CardTitle>
                  <CardDescription className="line-clamp-2 min-h-10">
                    {project.description || "No description"}
                  </CardDescription>
                  <CardAction>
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
                  </CardAction>
                </CardHeader>

                <CardFooter className="flex-col items-start gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-6">
                      <AvatarFallback className="text-[10px]">
                        {initials(project.lead)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="leading-tight">
                      <p className="text-muted-foreground">Project lead</p>
                      <p className="font-medium">{fullName(project.lead)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <CalendarDays className="size-3.5" />
                    <span>
                      {formatTimestamp(project.startDate, {
                        style: "dateOnly",
                      })}
                      {" - "}
                      {project.endDate
                        ? formatTimestamp(project.endDate, {
                            style: "dateOnly",
                          })
                        : "No end date"}
                    </span>
                  </div>
                  <div>
                    <Badge variant={project.visibility as "PUBLIC" | "PRIVATE"}>
                      {project.visibility}
                    </Badge>
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>

        {projects.length === 0 && (
          <Card className="mx-auto mt-16 max-w-md border border-dashed text-center ring-0">
            <CardHeader>
              <CardTitle className="text-xl">No projects yet</CardTitle>
              <CardDescription>
                You don&apos;t have any projects. Please create one.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setCreateProject(true)}>
                <Plus />
                Create your first project
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  )
}
export default Projects
