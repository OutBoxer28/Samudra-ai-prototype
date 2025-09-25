"use client"

import DarkModeToggle from "./dark-mode-toggle"

export default function Header() {
  return (
    <header className="sticky top-0 z-30 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8 h-14 flex items-center justify-between">
        <h1 className="text-balance text-lg md:text-xl font-semibold">
          {"Samudra AI 🌊"}
          <span className="sr-only">Samudra AI ocean data explorer</span>
        </h1>
        <div className="flex items-center gap-2">
          <DarkModeToggle />
        </div>
      </div>
    </header>
  )
}
