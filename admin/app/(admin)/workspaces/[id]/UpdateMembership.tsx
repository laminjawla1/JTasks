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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { FormErrors, WorkspaceMember } from "@/definitions"
import { workspaceMemberService } from "@/services/workspaceMembers"
import { UUID } from "crypto"
import { Loader2 } from "lucide-react"
import { useMemo, useState } from "react"
import RoleMultiSelect, { RoleOption } from "./RoleMultiSelect"

const MEMBERSHIP_STATUSES = ["ACTIVE", "SUSPENDED", "DISABLED"]

const statusLabel = (status: string) =>
  status.charAt(0) + status.slice(1).toLowerCase()

const sameIds = (a: string[], b: string[]) =>
  a.length === b.length && [...a].sort().join() === [...b].sort().join()

interface UpdateMembershipProps {
  workspaceId: UUID
  member: WorkspaceMember
  roles: RoleOption[]
  open: boolean
  setOpen: (state: boolean) => void
  onUpdated: () => void
}

const UpdateMembership = ({
  workspaceId,
  member,
  roles,
  open,
  setOpen,
  onUpdated,
}: UpdateMembershipProps) => {
  const initialRoleIds = member.roles?.map((r) => String(r.id)) ?? []

  const [loading, setLoading] = useState(false)
  const [roleIds, setRoleIds] = useState<string[]>(initialRoleIds)
  const [status, setStatus] = useState<string>(String(member.status))
  const [errors, setErrors] = useState<FormErrors>({})

  // The owner (system role) keeps their status
  const statusLocked = !!member.roles?.some((r) => r.systemRole)

  const statusItems = useMemo(
    () =>
      [...new Set([String(member.status), ...MEMBERSHIP_STATUSES])].map(
        (s) => ({ value: s, label: statusLabel(s) })
      ),
    [member.status]
  )

  const dirty =
    status !== String(member.status) || !sameIds(roleIds, initialRoleIds)

  const updateMembership = async (event: React.FormEvent) => {
    event.preventDefault()
    try {
      setLoading(true)
      setErrors({})
      const response = await workspaceMemberService.updateMembership(
        workspaceId,
        member.id,
        {
          roleIds: roleIds as UUID[],
          status: status as WorkspaceMember["status"],
        }
      )
      if (response.ok) {
        toast.add({
          type: "success",
          description: "Membership updated successfully",
        })
        onUpdated()
        setOpen(false)
      } else {
        const data = await response.json().catch(() => null)
        if (data?.errors) setErrors(data.errors)
        else {
          toast.add({
            type: "error",
            description: data?.errors.message || "Unable to update membership",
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={updateMembership} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Update membership</DialogTitle>
            <DialogDescription>
              Change the roles and status of{" "}
              <span className="font-medium text-foreground">
                {member.user.firstName} {member.user.lastName}
              </span>{" "}
              in this workspace.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="gap-5">
            <Field data-invalid={!!(errors.roleIds || errors.roleId)}>
              <FieldLabel htmlFor="roleIds">Roles</FieldLabel>
              <RoleMultiSelect
                id="roleIds"
                roles={roles}
                value={roleIds}
                onChange={setRoleIds}
                disabled={loading}
                invalid={!!(errors.roleIds || errors.roleId)}
              />
              <FieldDescription>
                {roles.some(
                  (r) => r.systemRole && roleIds.includes(String(r.id))
                )
                  ? "System roles such as Owner are locked. They can't be removed or given to anyone else."
                  : "You can pick more than one role."}
              </FieldDescription>
              {(errors.roleIds || errors.roleId) && (
                <FieldError>{errors.roleIds || errors.roleId}</FieldError>
              )}
            </Field>

            <Field data-invalid={!!errors.status}>
              <FieldLabel htmlFor="status">Status</FieldLabel>
              <Select
                items={statusItems}
                value={status}
                onValueChange={(value) => value && setStatus(value)}
                disabled={loading || statusLocked}
              >
                <SelectTrigger
                  id="status"
                  aria-invalid={!!errors.status}
                  className="w-full"
                >
                  <SelectValue placeholder="Select a status" />
                </SelectTrigger>
                <SelectContent>
                  {statusItems.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                {statusLocked
                  ? "The status of a workspace owner can't be changed."
                  : "Suspended members keep their place but lose access until reactivated."}
              </FieldDescription>
              {errors.status && <FieldError>{errors.status}</FieldError>}
            </Field>
          </FieldGroup>

          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button
              disabled={loading || roleIds.length === 0 || !dirty}
              type="submit"
            >
              {loading && <Loader2 className="animate-spin" />}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default UpdateMembership
