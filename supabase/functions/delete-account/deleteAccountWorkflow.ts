export type DeletionPhase = 'storage_access_lock' | 'storage_cleanup' | 'auth_deletion'

export type DeletionResult =
  | { deleted: true; removedStorageObjects: number }
  | { deleted: false; error: string; phase: DeletionPhase }

export interface DeletionAdapters {
  blockStorageAccess(userId: string): Promise<void>
  listStorageFiles(userId: string): Promise<string[]>
  removeStorageFiles(paths: string[]): Promise<void>
  deleteAuthUser(userId: string): Promise<void>
}

export async function executeAccountDeletion(userId: string, adapters: DeletionAdapters): Promise<DeletionResult> {
  let phase: DeletionPhase = 'storage_access_lock'
  try {
    await adapters.blockStorageAccess(userId)

    phase = 'storage_cleanup'
    const files = await adapters.listStorageFiles(userId)
    await adapters.removeStorageFiles(files)
    const remainingFiles = await adapters.listStorageFiles(userId)
    if (remainingFiles.length > 0) throw new Error('Private files remain after the deletion request.')

    phase = 'auth_deletion'
    await adapters.deleteAuthUser(userId)
    return { deleted: true, removedStorageObjects: files.length }
  } catch (cause) {
    return {
      deleted: false,
      error: cause instanceof Error ? cause.message : 'Account deletion failed.',
      phase,
    }
  }
}
