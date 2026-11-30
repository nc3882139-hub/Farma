import { describe, expect, it, vi } from 'vitest'
import { executeAccountDeletion, type DeletionAdapters } from './deleteAccountWorkflow'

describe('executeAccountDeletion', () => {
  it('blocks storage access and verifies cleanup before deleting Auth', async () => {
    const calls: string[] = []
    let listed = false
    const adapters: DeletionAdapters = {
      async blockStorageAccess() { calls.push('block') },
      async listStorageFiles() {
        calls.push('list')
        if (!listed) {
          listed = true
          return ['farmer/photo.png']
        }
        return []
      },
      async removeStorageFiles(paths) { calls.push(`remove:${paths.length}`) },
      async deleteAuthUser() { calls.push('delete-auth') },
    }

    await expect(executeAccountDeletion('user-a', adapters)).resolves.toEqual({
      deleted: true,
      removedStorageObjects: 1,
    })
    expect(calls).toEqual(['block', 'list', 'remove:1', 'list', 'delete-auth'])
  })

  it('reports partial storage cleanup and resumes remaining objects on retry', async () => {
    const remaining = ['farmer/one.png', 'farmer/two.png']
    let failFirstRemoval = true
    const adapters: DeletionAdapters = {
      async blockStorageAccess() {},
      async listStorageFiles() { return [...remaining] },
      async removeStorageFiles(paths) {
        if (failFirstRemoval) {
          failFirstRemoval = false
          remaining.splice(0, 1)
          throw new Error('Temporary storage failure.')
        }
        for (const path of paths) remaining.splice(remaining.indexOf(path), 1)
      },
      async deleteAuthUser() {},
    }

    await expect(executeAccountDeletion('user-a', adapters)).resolves.toMatchObject({
      deleted: false,
      phase: 'storage_cleanup',
      error: 'Temporary storage failure.',
    })
    await expect(executeAccountDeletion('user-a', adapters)).resolves.toEqual({
      deleted: true,
      removedStorageObjects: 1,
    })
    expect(remaining).toEqual([])
  })

  it('reports Auth failure after storage cleanup and allows an idempotent retry', async () => {
    let failFirstDeletion = true
    const adapters: DeletionAdapters = {
      async blockStorageAccess() {},
      async listStorageFiles() { return [] },
      async removeStorageFiles() {},
      async deleteAuthUser() {
        if (failFirstDeletion) {
          failFirstDeletion = false
          throw new Error('Temporary Auth failure.')
        }
      },
    }

    await expect(executeAccountDeletion('user-a', adapters)).resolves.toMatchObject({
      deleted: false,
      phase: 'auth_deletion',
      error: 'Temporary Auth failure.',
    })
    await expect(executeAccountDeletion('user-a', adapters)).resolves.toEqual({
      deleted: true,
      removedStorageObjects: 0,
    })
  })

  it('never begins storage cleanup when access cannot be blocked', async () => {
    const listStorageFiles = vi.fn(async () => [])
    const removeStorageFiles = vi.fn(async () => {})
    const deleteAuthUser = vi.fn(async () => {})
    const adapters: DeletionAdapters = {
      async blockStorageAccess() { throw new Error('Could not update profile.') },
      listStorageFiles,
      removeStorageFiles,
      deleteAuthUser,
    }

    await expect(executeAccountDeletion('user-a', adapters)).resolves.toMatchObject({
      deleted: false,
      phase: 'storage_access_lock',
      error: 'Could not update profile.',
    })
    expect(listStorageFiles).not.toHaveBeenCalled()
    expect(removeStorageFiles).not.toHaveBeenCalled()
    expect(deleteAuthUser).not.toHaveBeenCalled()
  })
})
