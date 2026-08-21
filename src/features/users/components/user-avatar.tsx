type Props = {
  name?: string | null;
  photoUrl?: string | null;
  size?: "sm" | "md" | "lg";
};

const sizeClass = {
  sm: "h-10 w-10 text-sm rounded-xl",
  md: "h-12 w-12 text-sm rounded-xl",
  lg: "h-24 w-24 text-2xl rounded-2xl",
};

export function UserAvatar({
  name,
  photoUrl,
  size = "md",
}: Props) {
  const className = sizeClass[size];

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name ?? "User"}
        className={`${className} shrink-0 object-cover`}
      />
    );
  }

  const initial = name?.trim()
    ? name.trim().charAt(0).toUpperCase()
    : "U";

  return (
    <div
      className={`flex shrink-0 items-center justify-center bg-blue-50 font-semibold text-blue-700 ${className}`}
    >
      {initial}
    </div>
  );
}
