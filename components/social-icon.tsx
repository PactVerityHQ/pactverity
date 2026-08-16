type SocialPlatform = "x" | "instagram" | "facebook" | "youtube" | "github" | "product-hunt";

const marks: Record<SocialPlatform, string> = {
  x: "X",
  instagram: "◎",
  facebook: "f",
  youtube: "▶",
  github: "GH",
  "product-hunt": "P",
};

export function SocialIcon({ platform }: { platform: SocialPlatform }) {
  return (
    <span className={`social-icon social-icon-${platform}`} aria-hidden="true">
      {marks[platform]}
    </span>
  );
}
