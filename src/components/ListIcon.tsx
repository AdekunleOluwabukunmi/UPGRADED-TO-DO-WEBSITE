import React from "react";
import {
  BookOpen,
  Briefcase,
  Heart,
  ListTodo,
  ShoppingCart,
  Sun,
} from "lucide-react";
import type { ListIconKey } from "@/types/facdi";

export const LIST_ICON_OPTIONS: { key: ListIconKey; label: string }[] = [
  { key: "list", label: "General" },
  { key: "briefcase", label: "Work" },
  { key: "heart", label: "Personal" },
  { key: "cart", label: "Groceries" },
  { key: "sun", label: "Routines" },
  { key: "book", label: "Reading" },
];

export function ListIcon({
  icon,
  className = "w-5 h-5",
}: {
  icon: string;
  className?: string;
}) {
  switch (icon) {
    case "briefcase":
      return <Briefcase className={className} aria-hidden="true" />;
    case "heart":
      return <Heart className={className} aria-hidden="true" />;
    case "cart":
      return <ShoppingCart className={className} aria-hidden="true" />;
    case "sun":
      return <Sun className={className} aria-hidden="true" />;
    case "book":
      return <BookOpen className={className} aria-hidden="true" />;
    default:
      return <ListTodo className={className} aria-hidden="true" />;
  }
}
