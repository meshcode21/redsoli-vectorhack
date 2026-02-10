"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        className:
          // Make the toast surface itself glassy (not just the container)
          "backdrop-blur-2xl bg-white/20 border border-white/30 shadow-2xl",
        ...props.toastOptions,
      }}
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          // Glassmorphism (overrides Sonner toast tokens)
          // Note: with `richColors`, Sonner uses per-variant tokens too, so we set those as well.
          "--normal-bg": "hsl(0 0% 100% / 0.18)",
          "--normal-text": "hsl(222.2 84% 4.9% / 0.92)",
          "--normal-border": "hsl(0 0% 100% / 0.28)",

          "--success-bg": "hsl(0 0% 100% / 0.18)",
          "--success-text": "hsl(222.2 84% 4.9% / 0.92)",
          "--success-border": "hsl(0 0% 100% / 0.28)",

          "--info-bg": "hsl(0 0% 100% / 0.18)",
          "--info-text": "hsl(222.2 84% 4.9% / 0.92)",
          "--info-border": "hsl(0 0% 100% / 0.28)",

          "--warning-bg": "hsl(0 0% 100% / 0.18)",
          "--warning-text": "hsl(222.2 84% 4.9% / 0.92)",
          "--warning-border": "hsl(0 0% 100% / 0.28)",

          "--error-bg": "hsl(0 0% 100% / 0.18)",
          "--error-text": "hsl(222.2 84% 4.9% / 0.92)",
          "--error-border": "hsl(0 0% 100% / 0.28)",

          "--loading-bg": "hsl(0 0% 100% / 0.18)",
          "--loading-text": "hsl(222.2 84% 4.9% / 0.92)",
          "--loading-border": "hsl(0 0% 100% / 0.28)",

          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
