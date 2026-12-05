"use client"

import EmptyState from "@/components/EmptyState"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { WorkspaceInvitation } from "@/definitions"
import { workspaceMemberService } from "@/services/workspaceMembers"
import { workspaceService } from "@/services/workspaces"
import { useWorkspaceStore } from "@/store/store"
import { formatTimestamp } from "@/utils"
import { UUID } from "crypto"
import { Loader2, Lock, Mail } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function AcceptWorkspaceInvitation() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const { id, token } = useParams()
  const { updateWorkspaces } = useWorkspaceStore()
  const [loading, setLoading] = useState(false)
  const [responding, setResponding] = useState<"accept" | "decline" | null>(
    null
  )
  const [invitation, setInvitation] = useState<WorkspaceInvitation | null>(null)

  const fetchInvitation = async () => {
    if (!id || !token) return
    try {
      setLoading(true)
      const response = await workspaceMemberService.getInvitation(
        id as UUID,
        token as string
      )
      if (response.ok) {
        const data = await response.json()
        setInvitation(data)
      } else {
        const data = await response.json()
        toast.add({
          type: "error",
          description: data.errors.message,
        })
      }
    } catch (error) {
      console.error("Unable to fetch invitation: ", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInvitation().finally(() => setMounted(true))
  }, [])

  const respond = async (action: "accept" | "decline") => {
    try {
      setResponding(action)
      const call =
        action === "accept"
          ? workspaceMemberService.acceptInvitation
          : workspaceMemberService.declineInvitation
      const response = await call(id as UUID, token as string)
      if (response.ok) {
        toast.add({
          type: "success",
          description:
            action === "accept"
              ? `You joined ${invitation?.workspace.name}`
              : "Invitation declined",
        })
        if (action === "accept") {
          const response = await workspaceService.getAll()
          if (response.ok) {
            const data = await response.json()
            updateWorkspaces(data)
          }
        }
        router.push("/workspaces")
      } else {
        const data = await response.json().catch(() => null)
        toast.add({
          type: "error",
          description:
            data?.errors?.message ||
            data?.message ||
            `Unable to ${action} invitation`,
          priority: "high",
        })
      }
    } catch (error) {
      console.error(`Unable to ${action} invitation: `, error)
    } finally {
      setResponding(null)
    }
  }

  if (!mounted || loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <Loader2
          className="size-8 animate-spin text-primary"
          aria-label="Loading"
        />
      </div>
    )
  }

  if (!invitation) {
    return (
      <EmptyState
        title="Invalid workspace invitation"
        description="Verify the token or ask your team to resend the invitation."
      >
        <Button onClick={() => router.push("/dashboard")}>
          Go to Dashboard
        </Button>
      </EmptyState>
    )
  }

  // Already used, expired or revoked
  if (invitation.status !== "PENDING") {
    return (
      <EmptyState
        title="This invitation is no longer available"
        description={`It is ${invitation.status.toLowerCase()}. Ask your team to send you a new one.`}
      >
        <Button onClick={() => router.push("/dashboard")}>
          Go to Dashboard
        </Button>
      </EmptyState>
    )
  }

  const busy = responding !== null

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="items-center text-center">
        <span className="mx-auto mb-2 grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
          <Mail className="size-6" />
        </span>
        <CardTitle className="text-xl">You&apos;ve been invited</CardTitle>
        <CardDescription>
          Accept or decline your invitation to join this workspace.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="rounded-xl border bg-primary/5 px-4 py-4 text-center">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Workspace
          </p>
          <p className="mt-1 text-xl font-semibold">
            {invitation.workspace.name}
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">
            You will be granted the following{" "}
            {invitation.roles.length === 1 ? "role" : "roles"}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {invitation.roles.map((role) => (
              <Badge key={role.id} variant="secondary">
                {role.systemRole && <Lock />}
                {role.name}
              </Badge>
            ))}
          </div>
        </div>

        {invitation.expiresAt && (
          <p className="text-xs text-muted-foreground">
            This invitation expires on{" "}
            {formatTimestamp(invitation.expiresAt.toString())}.
          </p>
        )}
      </CardContent>

      <CardFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          disabled={busy}
          onClick={() => respond("decline")}
        >
          {responding === "decline" && <Loader2 className="animate-spin" />}
          Decline
        </Button>
        <Button
          className="w-full sm:w-auto"
          disabled={busy}
          onClick={() => respond("accept")}
        >
          {responding === "accept" && <Loader2 className="animate-spin" />}
          Accept invitation
        </Button>
      </CardFooter>
    </Card>
  )
}
