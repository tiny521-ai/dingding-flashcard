type AppIconName =
  | "teacher"
  | "student"
  | "race"
  | "gift"
  | "book"
  | "sound"
  | "calendar"
  | "streak"
  | "lock"
  | "check"
  | "pen"
  | "clock"
  | "spark"
  | "muscle"
  | "users"
  | "close";

interface AppIconProps {
  name: AppIconName;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  bare?: boolean;
  className?: string;
}

const paths: Record<AppIconName, string> = {
  teacher: "M12 13.3a4.8 4.8 0 1 0 0-9.6 4.8 4.8 0 0 0 0 9.6Zm-8 7c1.3-3.7 4-5.6 8-5.6s6.7 1.9 8 5.6H4Zm14.7-16.6h1.8v2h2v1.8h-2v2h-1.8v-2h-2V5.7h2v-2Z",
  student: "M12 3.5L3 8l9 4.5L21 8l-9-4.5Zm-5 7.8v4.1c0 2.4 2.2 4.1 5 4.1s5-1.7 5-4.1v-4.1l-5 2.5l-5-2.5Z",
  race: "M5 3h2v18H5V3Zm4 1h10l-2.4 3.5L19 11H9V4Zm1 12h9v2h-9v-2Z",
  gift: "M3.8 9.3h16.4V20H3.8V9.3Zm0-3h6.6C9.4 4.7 8 3.4 6.5 4.1C4.7 4.9 5.1 6.3 6.7 6.3H3.8Zm9.8 0h3.7c1.6 0 2-1.4.2-2.2c-1.5-.7-2.9.6-3.9 2.2ZM11 9.3h2V20h-2V9.3Z",
  book: "M5 4.8A4.2 4.2 0 0 1 9.2 3H20v15H9.2A4.2 4.2 0 0 0 5 20.2V4.8Zm3.8 4.1h8.5v1.8H8.8V8.9Zm0 3.5H16v1.8H8.8v-1.8Z",
  sound: "M4 9h4l5.5-4.5v15L8 15H4V9Zm12.2-.8a6.2 6.2 0 0 1 0 7.6l-1.5-1.2a4.2 4.2 0 0 0 0-5.2l1.5-1.2Zm3-2.4a10 10 0 0 1 0 12.4l-1.5-1.2a8 8 0 0 0 0-10l1.5-1.2Z",
  calendar: "M7 3h2v3h6V3h2v3h3v14H4V6h3V3Zm-1 7v8h12v-8H6Zm4 2h4v4h-4v-4Z",
  streak: "M13 3c.7 3.6-1.6 4.9-2.9 6.8c-.8-.9-1.1-2.1-.8-3.5C6.9 8.2 5.5 10.6 5.5 13.5a6.5 6.5 0 0 0 13 0C18.5 9.6 15.6 6.2 13 3Zm-1 15a2.9 2.9 0 0 1-3-3c0-1.2.7-2.3 1.8-3.4c.1 1.4.9 2.2 2.2 3.1c.8.6 1.1 1.2 1.1 1.8A2.1 2.1 0 0 1 12 18Z",
  lock: "M7 9V7.8a5 5 0 0 1 10 0V9h1.5v11h-13V9H7Zm2 0h6V7.8a3 3 0 0 0-6 0V9Zm2 4.5h2v3h-2v-3Z",
  check: "M9.6 17.8L4.2 12.4l2.1-2.1l3.3 3.3l8.1-8.1l2.1 2.1l-10.2 10.2Z",
  pen: "M5 16.6V20h3.4L18.6 9.8l-3.4-3.4L5 16.6Zm12.6-13.2l3 3l-1.4 1.4l-3-3l1.4-1.4Z",
  clock: "M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17Zm1 4.3v4l3.2 2l-1 1.7L11 13V7.8h2Z",
  spark: "M12 2.8l2.3 6l6 .9l-4.4 4.2l1 6l-4.9-2.9l-4.9 2.9l1-6L3.7 9.7l6-.9L12 2.8Z",
  muscle: "M8.5 5.2c1.2 0 2.1.9 2.1 2.1v2h1.8c.4-1.5 1.2-2.8 2.3-3.8l1.4 1.4c-.9.9-1.5 2.3-1.5 4.1v1.4H9V7.3a.5.5 0 0 0-1 0V14c0 2 1.6 3.6 3.6 3.6H18V20h-6.4A6 6 0 0 1 5.6 14V7.3c0-1.2.9-2.1 2.1-2.1h.8Z",
  users: "M8.5 11.4a3.7 3.7 0 1 0 0-7.4a3.7 3.7 0 0 0 0 7.4Zm7-1a3 3 0 1 0 0-6a3 3 0 0 0 0 6ZM2.8 19.5c.9-4 2.9-6 5.7-6s4.8 2 5.7 6H2.8Zm10.8-5.4c2.8.2 4.6 2 5.4 5.4h2.2c-.8-4.4-2.7-6.6-5.7-6.6c-.7 0-1.3.1-1.9.3v.9Z",
  close: "M6.4 4.8L12 10.4l5.6-5.6l1.6 1.6L13.6 12l5.6 5.6l-1.6 1.6L12 13.6l-5.6 5.6l-1.6-1.6l5.6-5.6l-5.6-5.6l1.6-1.6Z",
};

const wrap = {
  xs: "h-5 w-5 rounded-lg",
  sm: "h-7 w-7 rounded-xl",
  md: "h-10 w-10 rounded-2xl",
  lg: "h-14 w-14 rounded-3xl",
  xl: "h-16 w-16 rounded-3xl",
};

const bare = {
  xs: "h-3 w-3",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
  xl: "h-8 w-8",
};

export default function AppIcon({ name, size = "md", bare: isBare = false, className = "" }: AppIconProps) {
  if (isBare) {
    return (
      <span className={`inline-flex items-center justify-center text-[#65a30d] ${className}`}>
        <svg viewBox="0 0 24 24" className={`${bare[size]} fill-current`} aria-hidden="true">
          <path d={paths[name]} />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center bg-gradient-to-br from-[#bef264] to-[#84cc16] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.75),0_8px_16px_rgba(101,163,13,.18)] ${wrap[size]} ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-1/2 w-1/2 fill-current" aria-hidden="true">
        <path d={paths[name]} />
      </svg>
    </span>
  );
}
