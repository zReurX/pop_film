import Link from "next/link";

interface ButtonCardProps {
  children: React.ReactNode;
  link?: string;
  text: string;
}

function ButtonCard({ children, link = "", text }: ButtonCardProps) {
  return (
    <div className="flex flex-col gap-2 items-center">
      <Link href={link}>{children}</Link>
      <p className="text-base text-muted-foreground">{text}</p>
    </div>
  );
}

export default ButtonCard;
