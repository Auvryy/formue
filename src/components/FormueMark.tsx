interface FormueMarkProps {
  className?: string;
}

export function FormueMark({ className = 'h-[18px] w-[18px]' }: FormueMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="8.5" height="8.5" />
      <path d="M13 2.5A8.5 8.5 0 0 1 21.5 11H13V2.5Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.5 13H11V21.5H2.5V13ZM4.6 15.1V19.4H8.9V15.1H4.6Z"
      />
      <circle cx="17.25" cy="17.25" r="3.2" />
    </svg>
  );
}
