"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

export function Select({
  value,
  onValueChange,
  children,
}: {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      {children}
    </SelectPrimitive.Root>
  );
}
export const SelectTrigger = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <SelectPrimitive.Trigger
    className={`flex h-10 w-full items-center justify-between rounded-lg border border-[#bdc8d3] bg-white px-3 text-sm text-[#213343] shadow-sm outline-none transition hover:border-[#ff6848] focus:border-[#ff6848] focus:ring-2 focus:ring-[#ff6848]/20 data-[state=open]:border-[#ff6848] data-[state=open]:ring-2 data-[state=open]:ring-[#ff6848]/20 ${className}`}
  >
    {children}
    <SelectPrimitive.Icon>
      <ChevronDown className="h-4 w-4 opacity-70" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
);
export const SelectValue = SelectPrimitive.Value;
export const SelectContent = ({ children }: { children: React.ReactNode }) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content className="z-[120] max-h-80 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-[#cbd6e2] bg-white p-1 text-sm shadow-xl">
      <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
);
export const SelectItem = ({
  value,
  children,
}: {
  value: string;
  children: React.ReactNode;
}) => (
  <SelectPrimitive.Item
    value={value}
    className="relative flex cursor-pointer select-none items-center rounded-md py-2 pl-8 pr-3 outline-none data-[highlighted]:bg-[#fff1eb] data-[highlighted]:text-[#e9572f]"
  >
    <SelectPrimitive.ItemIndicator className="absolute left-2">
      <Check className="h-4 w-4" />
    </SelectPrimitive.ItemIndicator>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
);
