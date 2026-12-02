"use client"

import { useState } from "react"
import CreateWorkspace from "./CreateWorkspace"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { useWorkspaceStore } from "@/store/store"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"

const Workspaces = () => {
  const router = useRouter()
  const { workspaces, update } = useWorkspaceStore()
  const [createWorkspace, setCreateWorkspace] = useState(false)

  return (
    <>
      {createWorkspace && (
        <CreateWorkspace open={createWorkspace} setOpen={setCreateWorkspace} />
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">Workspaces</h1>
          <Button onClick={() => setCreateWorkspace(true)}>
            <Plus />
            New Workspace
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((workspace) => (
            <Card
              key={workspace.id}
              className="cursor-pointer transition hover:shadow-lg hover:shadow-primary/5 hover:ring-primary/40"
              onClick={() => router.push(`/workspaces/${workspace.id}`)}
            >
              <CardHeader>
                <CardTitle className="truncate">{workspace.name}</CardTitle>
                <CardDescription className="line-clamp-2 min-h-10">
                  {workspace.description}
                </CardDescription>
                <CardAction className="flex items-center gap-1"></CardAction>
              </CardHeader>
              <CardFooter className="flex items-center justify-between gap-2 text-xs">
                <p className="truncate font-mono text-muted-foreground">
                  {workspace.slug}
                </p>
                <Badge>{workspace.status}</Badge>
              </CardFooter>
            </Card>
          ))}
        </div>

        {workspaces.length === 0 && (
          <Card className="mx-auto mt-16 max-w-md border border-dashed text-center ring-0">
            <CardHeader>
              <CardTitle className="text-xl">No workspaces yet</CardTitle>
              <CardDescription>
                You don&apos;t have any workspaces. Please create one.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setCreateWorkspace(true)}>
                <Plus />
                Create your first workspace
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  )
}

export default Workspaces
