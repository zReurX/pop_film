import { Button } from "../ui/button";

interface HeroNavProps {
  links: string[];
  active: string;
  setActive: (link: string) => void;
}

function HeroNav({ links, active, setActive }: HeroNavProps) {
  return (
    <div className="w-full">
      <ul className="flex md:flex-col items-center md:items-start justify-center gap-2 md:gap-4">
        {links.map((link, idx) => (
          <li key={idx} className="flex-1 md:w-full">
            <button
              onClick={() => setActive(link)}
              className={`
                w-full text-center md:text-left px-4 md:px-6 py-2 md:py-3 rounded-full text-[10px] md:text-sm font-black uppercase tracking-widest transition-all duration-300 whitespace-nowrap
                ${
                  active === link
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-105"
                    : "bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                }
              `}
            >
              {link}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default HeroNav;
