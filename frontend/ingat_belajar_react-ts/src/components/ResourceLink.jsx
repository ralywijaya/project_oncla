import { FiExternalLink, FiFileText } from "react-icons/fi";

export default function ResourceLink({
  href,
  name,
  label = "Buka file",
  className = "",
}) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-blue-700 hover:border-blue-300 hover:bg-blue-50 ${className}`}
    >
      <FiFileText aria-hidden="true" className="h-4 w-4 shrink-0" />
      <span className="min-w-0 truncate">{name || label}</span>
      <FiExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
    </a>
  );
}
