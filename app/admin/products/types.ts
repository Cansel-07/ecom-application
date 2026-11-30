// Plain types/constants shared between the "use server" actions file and
// client/server page components. Kept out of actions.ts because a
// "use server" module may only export async functions.
export interface ProductActionState {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

export const initialProductActionState: ProductActionState = {};
