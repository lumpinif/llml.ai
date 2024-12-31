import {
  Frame,
  GlobeIcon,
  LifeBuoy,
  Map as MapIcon,
  Moon,
  PieChart,
  Send,
  Settings2,
  SquareTerminal,
} from "lucide-react";

import NuqsIcon from "@llml/ui/components/icons/nuqs-icon";
import ResendIcon from "@llml/ui/components/icons/resend-icon";
import SupabaseIcon from "@llml/ui/components/icons/supabase-icon";
import UpstashIcon from "@llml/ui/components/icons/upstash-icon";
// import ZustandIcon from "@llml/ui/components/icons/zustand-icon";

import dynamic from "next/dynamic";
import { zustandLoader } from "./zustand-loader";

const ZustandIcon = dynamic(
  () => import("@llml/ui/components/icons/zustand-icon"),
  {
    loading: zustandLoader,
    ssr: false,
  },
);

export const SIDEBARDATA = {
  user: {
    name: "llml",
    email: "x1@example.com",
    avatar: "@/public/logo.png",
  },
  navMain: [
    {
      title: "Supabase Auth",
      url: "/login",
      icon: SupabaseIcon,
      isDefaultActive: true,
      items: [
        {
          title: "Login",
          url: "/login",
        },
        {
          title: "Sign up",
          url: "/sign-up",
        },
        {
          title: "Magic link",
          url: "/magic-link",
        },
        {
          title: "Forgot password",
          url: "/forgot-password",
        },
        {
          title: "Rest password",
          url: "/reset-password",
        },
      ],
    },
    {
      title: "Upstash",
      url: "/rate-limiter",
      icon: UpstashIcon,
      items: [
        {
          title: "Rate limiter",
          url: "/rate-limiter",
        },
      ],
    },
    {
      title: "Resend",
      url: "/send-email",
      icon: ResendIcon,
      items: [
        {
          title: "Send Email",
          url: "/send-email",
        },
      ],
    },
    {
      title: "Nuqs",
      url: "/nuqs",
      icon: NuqsIcon,
      items: [
        {
          title: "Url state manager",
          url: "/nuqs",
        },
      ],
    },
    {
      title: "Zustand",
      url: "/zustand",
      icon: ZustandIcon,
      items: [
        {
          title: "State manager",
          url: "/zustand",
        },
      ],
    },
  ],
  playground: [
    {
      title: "Metadata",
      url: "/metadata",
      icon: GlobeIcon,
      items: [
        {
          title: "Your IP & Location",
          url: "/metadata",
        },
      ],
    },
    {
      title: "Data processing",
      url: "/create-post",
      icon: SquareTerminal,
      items: [
        {
          title: "Create post",
          url: "/create-post",
        },
        {
          title: "Update profile",
          url: "/update-profile",
        },
        {
          title: "Share Link",
          url: "/share-link",
        },
      ],
    },
    {
      title: "Theme",
      url: "/theme",
      icon: Moon,
      items: [
        {
          title: "Theme toggles",
          url: "/theme",
        },
      ],
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "#",
        },
        {
          title: "Team",
          url: "#",
        },
        {
          title: "Billing",
          url: "#",
        },
        {
          title: "Limits",
          url: "#",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "#",
      icon: LifeBuoy,
    },
    {
      title: "Feedback",
      url: "#",
      icon: Send,
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: MapIcon,
    },
  ],
};
