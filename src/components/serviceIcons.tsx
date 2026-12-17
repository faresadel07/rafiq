// Explicit icon map for the service catalogue, so only the icons in use end up in the bundle.
import {
  Accessibility, ArrowLeftRight, Award, BadgeCheck, Banknote, BookMarked, BookOpen, Briefcase, BriefcaseBusiness, Building2,
  Calculator, CalendarClock, CalendarDays, CalendarPlus, CalendarRange, CalendarX, ClipboardCheck, ClipboardList, Clock,
  CreditCard, DoorOpen, ExternalLink, FileBadge, FileCheck, FileCheck2, FileText, FileWarning, Flag, Gavel, Globe, Goal,
  GraduationCap, HandCoins, Handshake, HeartHandshake, HeartPulse, Home, IdCard, Info, KeyRound, Landmark, Languages,
  LayoutGrid, LineChart, Link2, ListChecks, ListTodo, Lock, LogOut, Mail, MailCheck, Megaphone, MessageSquare,
  MessagesSquare, MonitorPlay, Newspaper, PauseCircle, PenLine, Plane, Printer, Receipt, ReceiptText, Repeat, Replace,
  Route, Scale, School, SearchCheck, Shield, ShieldCheck, Shuffle, Smartphone, Star, Stethoscope, Target, TimerReset,
  TrendingUp, UserCog, UserPlus, Users, Vote, Wallet, Wifi, type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  Accessibility, ArrowLeftRight, Award, BadgeCheck, Banknote, BookMarked, BookOpen, Briefcase, BriefcaseBusiness, Building2,
  Calculator, CalendarClock, CalendarDays, CalendarPlus, CalendarRange, CalendarX, ClipboardCheck, ClipboardList, Clock,
  CreditCard, DoorOpen, ExternalLink, FileBadge, FileCheck, FileCheck2, FileText, FileWarning, Flag, Gavel, Globe, Goal,
  GraduationCap, HandCoins, Handshake, HeartHandshake, HeartPulse, Home, IdCard, Info, KeyRound, Landmark, Languages,
  LayoutGrid, LineChart, Link2, ListChecks, ListTodo, Lock, LogOut, Mail, MailCheck, Megaphone, MessageSquare,
  MessagesSquare, MonitorPlay, Newspaper, PauseCircle, PenLine, Plane, Printer, Receipt, ReceiptText, Repeat, Replace,
  Route, Scale, School, SearchCheck, Shield, ShieldCheck, Shuffle, Smartphone, Star, Stethoscope, Target, TimerReset,
  TrendingUp, UserCog, UserPlus, Users, Vote, Wallet, Wifi,
}

export function SvcIcon({ name, size = 17 }: { name: string; size?: number }) {
  const I = ICONS[name] ?? FileText
  return <I size={size} />
}
