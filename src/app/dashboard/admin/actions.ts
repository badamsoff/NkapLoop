'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createUser(formData: any) {
  const supabase = await createClient()
  
  // Check if current user is admin
  const { data: { user: currentUser } } = await supabase.auth.getUser()
  if (!currentUser) return { error: 'Non authentifié' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', currentUser.id)
    .single()

  if (profile?.role !== 'admin') {
    return { error: 'Accès refusé' }
  }

  const adminClient = createAdminClient()
  
  // 1. Create user in Auth
  const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
    email: formData.email,
    password: formData.password,
    email_confirm: true,
    user_metadata: {
      full_name: formData.full_name
    }
  })

  if (authError) return { error: authError.message }

    // 2. Update profile (profile is usually created by trigger, but we ensure it has the right data)
    // Give the trigger some time or just update it
    const { error: profileError } = await adminClient
      .from('profiles')
      .update({
        full_name: formData.full_name,
        company_name: formData.company_name,
        role: formData.role || 'buyer',
        city: formData.city,
        is_verified: true, // Admin-created users are pre-verified
        verification_status: 'verified'
      })
      .eq('id', authUser.user.id)

  if (profileError) {
    console.error('Error updating profile:', profileError)
    // Even if profile update fails, user is created. We might want to delete user if profile fails.
  }

  revalidatePath('/dashboard/admin')
  return { success: true }
}
