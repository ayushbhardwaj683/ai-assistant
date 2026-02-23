
'use client'

import * as React from 'react'
import { toast as sonnerToast } from "sonner"

type Toast = {
  title?: React.ReactNode
  description?: React.ReactNode
}
function toast({ title, description }: Toast) {
  sonnerToast(title as string, {
    description: description as string,
  })
}

function useToast() {
  return {
    toast,
  }
}

export { useToast, toast }