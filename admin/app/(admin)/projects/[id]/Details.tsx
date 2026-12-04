import { Project } from "@/definitions"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { formatTimestamp } from "@/utils"

const Details = ({ project }: { project: Project | null }) => {
  if (!project) return
  return (
    <Card>
      <CardHeader>
        <CardTitle>Details</CardTitle>
        <CardDescription>Core information about this project.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Name">{project.name}</DetailItem>
          <DetailItem label="Project lead">
            {project.lead
              ? `${project.lead.firstName} ${project.lead.lastName}`
              : "—"}
          </DetailItem>
          <DetailItem label="Status">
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
          </DetailItem>

          <DetailItem label="Start date">
            {formatTimestamp(project.startDate, { style: "dateOnly" })}
          </DetailItem>
          <DetailItem label="End date">
            {project.endDate
              ? formatTimestamp(project.endDate, { style: "dateOnly" })
              : "No end date"}
          </DetailItem>
          <DetailItem label="Visibility">
            <Badge variant={project.visibility as "PUBLIC" | "PRIVATE"}>
              {project.visibility}
            </Badge>
          </DetailItem>

          <DetailItem
            label="Description"
            wrap
            className="sm:col-span-2 lg:col-span-3"
          >
            {project.description || (
              <span className="text-muted-foreground">No description</span>
            )}
          </DetailItem>

          <DetailItem label="ID" mono>
            {project.id}
          </DetailItem>
          <DetailItem label="Created at">
            {formatTimestamp(project.createdAt)}
          </DetailItem>
          <DetailItem label="Updated at">
            {formatTimestamp(project.updatedAt)}
          </DetailItem>
        </dl>
      </CardContent>
    </Card>
  )
}

const DetailItem = ({
  label,
  mono = false,
  wrap = false,
  className,
  children,
}: {
  label: string
  mono?: boolean
  wrap?: boolean
  className?: string
  children: React.ReactNode
}) => {
  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd
        className={cn(
          "text-sm",
          wrap ? "leading-relaxed" : "truncate",
          mono && "font-mono text-xs"
        )}
      >
        {children}
      </dd>
    </div>
  )
}

export default Details
