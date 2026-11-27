// Preserve ordinary sign-out and all local tracker/draft records. The extra
// access proof introduced for reconciliation must not survive intentional logout.
export async function signOutWithStatusProofCleanup(owner:string|null,signOut:()=>Promise<void>,forget:(owner:string)=>Promise<void>){await signOut();if(owner)await forget(owner);}
