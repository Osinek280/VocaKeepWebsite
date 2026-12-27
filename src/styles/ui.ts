// Shared Tailwind class lists keep repeated controls consistent.

export const footerLink =
  "footer-link relative isolate inline-block w-fit leading-[1.2] font-medium text-muted no-underline transition-[color] duration-[140ms] ease-[ease] before:pointer-events-none before:absolute before:top-[-5px] before:right-[-8px] before:bottom-[-5px] before:left-[-8px] before:-z-1 before:rounded-lg before:bg-brand-soft before:opacity-0 before:transition-[opacity] before:duration-[140ms] before:ease-[ease] before:content-[''] focus-visible:text-brand motion-reduce:transition-none motion-reduce:before:transition-none [&:focus-visible::before]:opacity-100 [&[aria-current='page']]:text-brand [@media(hover:hover)]:hover:text-brand [@media(hover:hover)]:[&:hover::before]:opacity-100";

export const formControl =
  "box-border w-full min-w-0 rounded-xl border border-solid border-line bg-white px-3 py-[0.625rem] [font-family:inherit] text-[length:inherit] leading-[1.5] [font-weight:inherit] text-ink focus-visible:[outline:2px_solid_var(--color-brand)] focus-visible:outline-offset-[3px] disabled:bg-[#f7f5fa] disabled:opacity-80";

export const analyticsButton =
  "mx-0 my-0 min-h-11 cursor-pointer rounded-[10px] border border-solid border-brand bg-white px-4 py-[9px] [font-family:inherit] text-[length:inherit] leading-[inherit] font-semibold text-brand hover:bg-brand-soft focus-visible:[outline:2px_solid_#4c2a85] focus-visible:outline-offset-[3px] at-most-600:[flex:1]";

export const dropdownTrigger =
  "vk-dropdown-trigger box-border grid min-h-11 max-w-full cursor-pointer list-none items-center gap-2 rounded-xl border border-solid border-[#9286ab33] bg-transparent px-3 py-[10px] text-left [font-family:inherit] text-[length:inherit] leading-[20px] font-medium text-inherit hover:bg-[#9286ab18] focus-visible:[outline:2px_solid_currentColor] focus-visible:outline-offset-[2px] disabled:cursor-default disabled:opacity-80 [&::-webkit-details-marker]:hidden [&[aria-expanded='true']]:bg-[#9286ab18] [&[aria-expanded='true']_.vk-dropdown-chevron]:[transform:rotate(180deg)]";

export const dropdownPanel =
  "vk-dropdown-panel absolute top-[calc(100%_+_0.4rem)] right-0 z-50 box-border max-w-[calc(100vw_-_48px)] rounded-[0.875rem] border border-solid border-[#9286ab40] px-[0.4rem] py-[0.4rem] shadow-[0_8px_30px_#2a1a4a20] [background:var(--sl-color-bg,_white)]";

export const dropdownOption =
  "vk-dropdown-option grid min-h-11 w-full cursor-pointer grid-cols-[minmax(0,_1fr)_16px] items-center justify-between gap-4 rounded-lg border-0 bg-transparent px-[0.8rem] py-[0.6rem] text-left [font-family:inherit] text-[length:inherit] leading-[20px] [font-weight:inherit] text-inherit no-underline hover:bg-[#9286ab18] focus-visible:[outline:2px_solid_currentColor] focus-visible:outline-offset-[2px] [&[aria-current]]:bg-[#9286ab18] [&[aria-selected='true']]:bg-[#9286ab18]";

export const dropdownChevron =
  "vk-dropdown-chevron block transition-transform duration-[140ms] ease-[ease] motion-reduce:transition-none";
