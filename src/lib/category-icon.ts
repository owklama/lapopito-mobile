import {
  BookOpen,
  Coffee,
  GraduationCap,
  Landmark,
  Laptop,
  Users,
  type LucideIcon,
} from "lucide-react-native";
import type { PlaceCategory } from "@/types/place";

export const categoryIcon: Record<PlaceCategory, LucideIcon> = {
  cafe: Coffee,
  library: BookOpen,
  coworking: Laptop,
  university: GraduationCap,
  community: Users,
  other: Landmark,
};
