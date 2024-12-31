import { Card } from "@llml/ui/components/ui/card";
import { cn } from "@llml/ui/lib/utils";
import React from "react";

export interface ShellHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: React.ReactNode;
  title?: React.ReactNode;
}

export interface ShellProps extends React.HTMLAttributes<HTMLDivElement> {
  header?: ShellHeaderProps;
}

const ShellHeader = React.forwardRef<HTMLDivElement, ShellHeaderProps>(
  ({ className, icon, title, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex items-center gap-1.5 border-b px-3 py-2.5 text-muted-foreground text-sm",
        className,
      )}
      {...props}
    >
      {icon}
      {title}
    </div>
  ),
);

ShellHeader.displayName = "ShellHeader";

export const Shell = React.forwardRef<HTMLDivElement, ShellProps>(
  ({ className, header, children, ...props }, ref) => (
    <Card
      ref={ref}
      className={cn("overflow-hidden rounded-2xl p-0", className)}
      {...props}
    >
      {header && <ShellHeader {...header} />}
      {children}
    </Card>
  ),
);

Shell.displayName = "Shell";
