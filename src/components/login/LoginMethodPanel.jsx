import { ChevronDown } from "lucide-react";

// Açılıp kapanabilen giriş yöntemi kartı (erişilebilir accordion bölümü).
export default function LoginMethodPanel({
  id,
  title,
  description,
  icon,
  open,
  onToggle,
  children,
}) {
  return (
    <section
      className={`rounded-[8px] border transition-colors ${
        open ? "border-[#23A6F0]" : "border-[#E6E6E6]"
      }`}
    >
      <button
        type="button"
        id={`${id}-header`}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-4 text-left"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4FAFE] text-[#23A6F0]">
          {icon}
        </span>

        <span className="flex-1">
          <span className="block text-[15px] font-bold text-[#252B42]">
            {title}
          </span>
          <span className="block text-[12px] text-[#737373]">
            {description}
          </span>
        </span>

        <ChevronDown
          size={20}
          className={`shrink-0 text-[#737373] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          id={`${id}-panel`}
          role="region"
          aria-labelledby={`${id}-header`}
          className="border-t border-[#E6E6E6] px-4 py-5"
        >
          {children}
        </div>
      )}
    </section>
  );
}
