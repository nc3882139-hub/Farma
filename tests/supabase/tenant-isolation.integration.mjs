import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_STAGING_URL
const anonKey = process.env.SUPABASE_STAGING_ANON_KEY
const projectRef = process.env.SUPABASE_STAGING_PROJECT_REF
const approvedProjectRef = process.env.FARMA_STAGING_PROJECT_REF_ALLOWLIST
const environment = process.env.SUPABASE_TEST_ENVIRONMENT
const missing = [
  ['SUPABASE_STAGING_URL', supabaseUrl],
  ['SUPABASE_STAGING_ANON_KEY', anonKey],
  ['SUPABASE_STAGING_PROJECT_REF', projectRef],
  ['FARMA_STAGING_PROJECT_REF_ALLOWLIST', approvedProjectRef],
  ['SUPABASE_TEST_ENVIRONMENT=staging', environment === 'staging' ? environment : undefined],
].filter(([, value]) => !value).map(([name]) => name)

if (missing.length) {
  throw new Error(`Staging integration tests require: ${missing.join(', ')}. No test cases were run.`)
}

if (projectRef !== approvedProjectRef) {
  throw new Error('SUPABASE_STAGING_PROJECT_REF must match the independently approved staging project ref.')
}

const parsedUrl = new URL(supabaseUrl)
if (parsedUrl.protocol !== 'https:' || parsedUrl.hostname !== `${projectRef}.supabase.co`) {
  throw new Error('SUPABASE_STAGING_URL host must match SUPABASE_STAGING_PROJECT_REF; refusing a non-staging target.')
}

const bucketName = 'crop-reports'
const date = new Date().toISOString().slice(0, 10)
const futureDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

function createAnonClient() {
  return createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

async function createTestUser(label) {
  const client = createAnonClient()
  const email = `farma-staging-${label}-${randomUUID()}@example.test`
  const password = `Farma-${randomUUID()}-A1!`
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: { data: { full_name: `FARMA ${label} test` } },
  })
  if (error || !data.user || !data.session) {
    const orphanHint = data.user
      ? ` Remove unconfirmed staging test user ${data.user.id} (${email}) from Auth before rerunning.`
      : ''
    throw new Error(`Could not create an authenticated staging test user. Confirm email verification is disabled for this disposable staging project.${orphanHint}`)
  }
  return { client, id: data.user.id, email, password }
}

async function insertOne(client, table, row) {
  const { data, error } = await client.from(table).insert(row).select('id').single()
  if (error || !data) throw new Error(`Could not create the ${table} staging fixture.`)
  return data.id
}

async function createDataset(user, label) {
  const farmName = `FARMA ${label} ${randomUUID()}`
  const farmId = await insertOne(user.client, 'farms', {
    user_id: user.id,
    name: farmName,
    farmer_name: `Farmer ${label}`,
    state: 'West Bengal',
    district: 'Nadia',
    village: 'Staging test',
    area_ha: 0.2,
    unit: 'hectare',
    soil_type: 'Loam',
    irrigation_type: 'Canal',
    farming_type: 'mixed',
  })
  const cropId = await insertOne(user.client, 'crops', {
    user_id: user.id,
    farm_id: farmId,
    name: 'Staging Paddy',
    variety: label,
    sowing_date: date,
    expected_harvest_date: futureDate,
    stage: 'Sowing',
  })
  const ids = {
    profiles: user.id,
    farms: farmId,
    crops: cropId,
    crop_activities: await insertOne(user.client, 'crop_activities', {
      user_id: user.id,
      crop_id: cropId,
      activity_type: 'test',
      notes: `fixture ${label}`,
      activity_date: date,
    }),
    reminders: await insertOne(user.client, 'reminders', {
      user_id: user.id,
      crop_id: cropId,
      title: `Reminder ${label}`,
      due_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    }),
    crop_reports: await insertOne(user.client, 'crop_reports', {
      user_id: user.id,
      crop_id: cropId,
      symptoms: `staging fixture ${label}`,
      result: { test: true },
    }),
    farm_transactions: await insertOne(user.client, 'farm_transactions', {
      user_id: user.id,
      farm_id: farmId,
      crop_id: cropId,
      type: 'expense',
      date,
      category: 'staging-test',
      amount: 1,
      notes: `fixture ${label}`,
    }),
    chat_messages: await insertOne(user.client, 'chat_messages', {
      user_id: user.id,
      role: 'user',
      content: `staging fixture ${label}`,
    }),
    consultation_requests: await insertOne(user.client, 'consultation_requests', {
      user_id: user.id,
      mode: 'chat',
      message: `staging fixture ${label}`,
    }),
  }

  const profileResult = await user.client.from('profiles').select('*').eq('id', user.id).single()
  if (profileResult.error || !profileResult.data) throw new Error('The Auth profile trigger did not create the staging profile.')

  const specs = [
    { table: 'profiles', id: ids.profiles, field: 'full_name', value: profileResult.data.full_name, insert: { id: user.id, full_name: 'Unauthorized profile update' }, restore: profileResult.data },
    { table: 'farms', id: ids.farms, field: 'name', value: farmName, insert: { user_id: user.id, name: `Unauthorized ${label}`, farmer_name: 'Intruder', state: 'West Bengal', district: 'Nadia' } },
    { table: 'crops', id: ids.crops, field: 'name', value: 'Staging Paddy', insert: { user_id: user.id, farm_id: farmId, name: `Unauthorized ${label}` } },
    { table: 'crop_activities', id: ids.crop_activities, field: 'notes', value: `fixture ${label}`, insert: { user_id: user.id, crop_id: cropId, notes: 'unauthorized' } },
    { table: 'reminders', id: ids.reminders, field: 'title', value: `Reminder ${label}`, insert: { user_id: user.id, crop_id: cropId, title: 'Unauthorized reminder', due_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() } },
    { table: 'crop_reports', id: ids.crop_reports, field: 'symptoms', value: `staging fixture ${label}`, insert: { user_id: user.id, crop_id: cropId, symptoms: 'unauthorized' } },
    { table: 'farm_transactions', id: ids.farm_transactions, field: 'notes', value: `fixture ${label}`, insert: { user_id: user.id, farm_id: farmId, crop_id: cropId, type: 'expense', date, category: 'staging-test', amount: 1, notes: 'unauthorized' } },
    { table: 'chat_messages', id: ids.chat_messages, field: 'content', value: `staging fixture ${label}`, insert: { user_id: user.id, role: 'user', content: 'unauthorized' } },
    { table: 'consultation_requests', id: ids.consultation_requests, field: 'message', value: `staging fixture ${label}`, insert: { user_id: user.id, mode: 'chat', message: 'unauthorized' } },
  ]

  return { farmId, cropId, ids, specs }
}

async function assertCannotAccessOwnerRows(t, attacker, owner, dataset) {
  await t.test(`cannot access or mutate ${owner.email}'s private records`, async t => {
    for (const spec of dataset.specs) {
      await t.test(`${spec.table}: SELECT is isolated`, async () => {
        const { data, error } = await attacker.client.from(spec.table).select('id').eq('id', spec.id)
        assert.ifError(error)
        assert.equal(data?.length ?? 0, 0)
      })

      await t.test(`${spec.table}: INSERT cannot claim another owner`, async () => {
        if (spec.table === 'profiles') {
          const removed = await owner.client.from('profiles').delete().eq('id', spec.id).select('id')
          assert.ifError(removed.error)
          assert.equal(removed.data?.length, 1, 'Could not prepare an unused profile key for the insert-denial test.')
          let insertionError
          try {
            insertionError = (await attacker.client.from('profiles').insert(spec.insert)).error
          } finally {
            const restored = await owner.client.from('profiles').upsert(spec.restore)
            assert.ifError(restored.error)
          }
          assert.ok(insertionError, 'Another user inserted a profile for the owner.')
          return
        }
        const { error } = await attacker.client.from(spec.table).insert(spec.insert)
        assert.ok(error, `${spec.table} accepted an insert owned by another user`)
      })

      await t.test(`${spec.table}: UPDATE is isolated`, async () => {
        const { data, error } = await attacker.client.from(spec.table)
          .update({ [spec.field]: `tampered by ${attacker.id}` })
          .eq('id', spec.id)
          .select('id')
        assert.ifError(error)
        assert.equal(data?.length ?? 0, 0)
      })

      await t.test(`${spec.table}: DELETE is isolated`, async () => {
        const { data, error } = await attacker.client.from(spec.table).delete().eq('id', spec.id).select('id')
        assert.ifError(error)
        assert.equal(data?.length ?? 0, 0)
      })

      await t.test(`${spec.table}: owner data remains unchanged`, async () => {
        const { data, error } = await owner.client.from(spec.table).select(spec.field).eq('id', spec.id).single()
        assert.ifError(error)
        assert.equal(data[spec.field], spec.value)
      })
    }
  })
}

async function invokeAccountDeletion(user) {
  const { data: { session }, error: signInError } = await user.client.auth.signInWithPassword({
    email: user.email,
    password: user.password,
  })
  if (signInError || !session) throw new Error('Could not reauthenticate the temporary staging user for deletion.')
  const { data, error } = await user.client.functions.invoke('delete-account', { body: {} })
  if (error) throw new Error('The deployed delete-account Edge Function did not complete successfully.')
  return { data, staleAccessToken: session.access_token }
}

test('staging two-user RLS, storage isolation, and account deletion', async t => {
  const users = []
  let userA
  let userADeleted = false
  try {
    userA = await createTestUser('a')
    users.push(userA)
    const userB = await createTestUser('b')
    users.push(userB)
    const datasetA = await createDataset(userA, 'A')
    const datasetB = await createDataset(userB, 'B')

    await t.test('both users cannot read or mutate the other user data', async t => {
      await assertCannotAccessOwnerRows(t, userA, userB, datasetB)
      await assertCannotAccessOwnerRows(t, userB, userA, datasetA)
    })

    await t.test('authenticated users cannot change the server-managed deletion marker', async () => {
      const markerUpdate = await userA.client.from('profiles')
        .update({ deletion_requested_at: new Date().toISOString() })
        .eq('id', userA.id)
        .select('id')
      assert.ok(markerUpdate.error, 'A user changed the server-managed deletion marker.')

      const profile = await userA.client.from('profiles')
        .select('deletion_requested_at')
        .eq('id', userA.id)
        .single()
      assert.ifError(profile.error)
      assert.equal(profile.data.deletion_requested_at, null)
    })

    await t.test('child records cannot reference another user farm or crop', async () => {
      const crossFarmCrop = await userB.client.from('crops').insert({
        user_id: userB.id,
        farm_id: datasetA.farmId,
        name: 'Cross-tenant crop',
      })
      assert.ok(crossFarmCrop.error, 'Crop policy accepted a farm owned by the other user.')

      const crossCropActivity = await userB.client.from('crop_activities').insert({
        user_id: userB.id,
        crop_id: datasetA.cropId,
        notes: 'Cross-tenant activity',
      })
      assert.ok(crossCropActivity.error, 'Activity policy accepted a crop owned by the other user.')

      const crossCropReminder = await userB.client.from('reminders').insert({
        user_id: userB.id,
        crop_id: datasetA.cropId,
        title: 'Cross-tenant reminder',
        due_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      })
      assert.ok(crossCropReminder.error, 'Reminder policy accepted a crop owned by the other user.')

      const crossCropReport = await userB.client.from('crop_reports').insert({
        user_id: userB.id,
        crop_id: datasetA.cropId,
        symptoms: 'Cross-tenant report',
      })
      assert.ok(crossCropReport.error, 'Report policy accepted a crop owned by the other user.')

      const crossCropTransaction = await userB.client.from('farm_transactions').insert({
        user_id: userB.id,
        farm_id: datasetB.farmId,
        crop_id: datasetA.cropId,
        type: 'expense',
        date,
        category: 'staging-test',
        amount: 1,
      })
      assert.ok(crossCropTransaction.error, 'Transaction policy accepted a crop owned by the other user.')
    })

    await t.test('signed-out callers cannot read private rows or private storage', async () => {
      const anonymous = createAnonClient()
      const row = await anonymous.from('farms').select('id').eq('id', datasetA.farmId)
      assert.ifError(row.error)
      assert.equal(row.data?.length ?? 0, 0)
    })

    const objectPath = `${userA.id}/tenant-isolation-${randomUUID()}.txt`
    await t.test('private bucket permits owner access and denies cross-user file operations', async () => {
      const upload = await userA.client.storage.from(bucketName).upload(objectPath, Buffer.from('owner-only'), {
        contentType: 'text/plain',
      })
      assert.ifError(upload.error)

      const ownerDownload = await userA.client.storage.from(bucketName).download(objectPath)
      assert.ifError(ownerDownload.error)
      assert.equal(await ownerDownload.data.text(), 'owner-only')

      const signedOutDownload = await createAnonClient().storage.from(bucketName).download(objectPath)
      assert.ok(signedOutDownload.error, 'A signed-out caller downloaded a private object.')

      const foreignDownload = await userB.client.storage.from(bucketName).download(objectPath)
      assert.ok(foreignDownload.error, 'Another user downloaded a private object.')

      const foreignListing = await userB.client.storage.from(bucketName).list(userA.id)
      assert.ok(foreignListing.error || !foreignListing.data?.some(entry => entry.name === objectPath.split('/').pop()), 'Another user listed a private object.')

      const foreignUpload = await userB.client.storage.from(bucketName).upload(`${userA.id}/foreign-upload.txt`, Buffer.from('intruder'))
      assert.ok(foreignUpload.error, 'Another user uploaded into the owner folder.')

      const foreignUpdate = await userB.client.storage.from(bucketName).update(objectPath, Buffer.from('tampered'))
      assert.ok(foreignUpdate.error, 'Another user updated the private object.')

      const foreignRemoval = await userB.client.storage.from(bucketName).remove([objectPath])
      assert.ok(foreignRemoval.error || foreignRemoval.data?.length === 0, 'Another user removed the private object.')

      const stillOwned = await userA.client.storage.from(bucketName).download(objectPath)
      assert.ifError(stillOwned.error)
      assert.equal(await stillOwned.data.text(), 'owner-only')

      const ownerUpdate = await userA.client.storage.from(bucketName).update(objectPath, Buffer.from('owner-updated'))
      assert.ifError(ownerUpdate.error)
      const ownerUpdatedDownload = await userA.client.storage.from(bucketName).download(objectPath)
      assert.ifError(ownerUpdatedDownload.error)
      assert.equal(await ownerUpdatedDownload.data.text(), 'owner-updated')

      const ownerRestore = await userA.client.storage.from(bucketName).update(objectPath, Buffer.from('owner-only'))
      assert.ifError(ownerRestore.error)

      const ownerRemoval = await userA.client.storage.from(bucketName).remove([objectPath])
      assert.ifError(ownerRemoval.error)
      assert.equal(ownerRemoval.data?.length, 1)

      const ownerReupload = await userA.client.storage.from(bucketName).upload(objectPath, Buffer.from('owner-only'), {
        contentType: 'text/plain',
      })
      assert.ifError(ownerReupload.error)
    })

    await t.test('public reference tables allow reads only', async () => {
      const fixtureSource = 'farma-staging-security-test'
      const cases = [
        { table: 'mandi_prices', insert: { source: fixtureSource, data_date: date, status: 'demo', is_demo: true, crop: 'test' }, update: { crop: 'unauthorized' } },
        { table: 'weather_records', insert: { source: fixtureSource, data_date: date, status: 'demo', is_demo: true, payload: { test: true } }, update: { payload: { changed: true } } },
        { table: 'government_schemes', insert: { source: fixtureSource, data_date: date, status: 'demo', is_demo: true, name: 'Staging test' }, update: { name: 'unauthorized' } },
        { table: 'expert_profiles', insert: { source: fixtureSource, data_date: date, status: 'demo', is_demo: true, name: 'Staging test' }, update: { name: 'unauthorized' } },
        { table: 'learning_resources', insert: { source: fixtureSource, data_date: date, status: 'demo', is_demo: true, title: 'Staging test' }, update: { title: 'unauthorized' } },
      ]

      for (const fixture of cases) {
        const { data, error } = await userB.client.from(fixture.table)
          .select('*')
          .eq('source', fixtureSource)
          .eq('is_demo', true)
          .limit(1)
        assert.ifError(error)
        assert.ok(data?.[0], `Seed a dedicated ${fixtureSource} row in ${fixture.table} before testing update and delete denial.`)

        const insert = await userB.client.from(fixture.table).insert(fixture.insert).select('id').maybeSingle()
        if (insert.data?.id) {
          const cleanup = await userB.client.from(fixture.table).delete().eq('id', insert.data.id).select('id')
          assert.ifError(cleanup.error)
          assert.equal(cleanup.data?.length, 1, `Could not remove the unexpectedly inserted ${fixture.table} test row.`)
        }
        assert.ok(insert.error, `${fixture.table} accepted an authenticated insert.`)

        const original = data[0]
        const update = await userB.client.from(fixture.table).update(fixture.update).eq('id', original.id).select('id')
        if (update.data?.length) {
          const restore = await userB.client.from(fixture.table).update(original).eq('id', original.id)
          assert.ifError(restore.error)
        }
        assert.ifError(update.error)
        assert.equal(update.data?.length ?? 0, 0, `${fixture.table} allowed an authenticated update.`)

        const deletion = await userB.client.from(fixture.table).delete().eq('id', original.id).select('id')
        if (deletion.data?.length) {
          const restore = await userB.client.from(fixture.table).insert(original)
          assert.ifError(restore.error)
        }
        assert.ifError(deletion.error)
        assert.equal(deletion.data?.length ?? 0, 0, `${fixture.table} allowed an authenticated delete.`)
      }
    })

    await t.test('deleting a user removes Auth, private rows, and private storage', async () => {
      const concurrentPaths = Array.from({ length: 5 }, () => `${userA.id}/concurrent-${randomUUID()}.txt`)
      const concurrentUploads = Promise.allSettled(concurrentPaths.map(path =>
        userA.client.storage.from(bucketName).upload(path, Buffer.from('concurrent upload')),
      ))
      let deletion
      try {
        deletion = await invokeAccountDeletion(userA)
      } catch (cause) {
        await concurrentUploads
        throw cause
      }
      if (deletion.data?.deleted) userADeleted = true
      const uploadSettlements = await concurrentUploads
      assert.equal(uploadSettlements.filter(result => result.status === 'rejected').length, 0, 'A concurrent upload request failed unexpectedly.')
      const uploadResults = uploadSettlements.map(result => result.status === 'fulfilled' ? result.value : null)
      const { data: result, staleAccessToken } = deletion
      assert.equal(result?.deleted, true)
      const successfulConcurrentUploads = uploadResults.filter(upload => !upload.error).length
      assert.ok(result.removedStorageObjects >= successfulConcurrentUploads + 1)

      const current = await userA.client.auth.getUser()
      assert.ok(current.error || !current.data.user, 'The deleted account still has a valid Auth session.')

      const privateTables = [
        'farms',
        'crops',
        'crop_activities',
        'reminders',
        'crop_reports',
        'farm_transactions',
        'chat_messages',
        'consultation_requests',
      ]
      for (const table of privateTables) {
        const query = new URLSearchParams({ select: 'id', user_id: `eq.${userA.id}` })
        const response = await fetch(`${supabaseUrl}/rest/v1/${table}?${query}`, {
          headers: { apikey: anonKey, Authorization: `Bearer ${staleAccessToken}` },
        })
        assert.ok(response.ok || response.status === 401, `Unexpected stale-token read status for ${table}.`)
        if (response.ok) assert.deepEqual(await response.json(), [], `Stale JWT read rows from ${table} after deletion.`)
      }

      const profileQuery = new URLSearchParams({ select: 'id', id: `eq.${userA.id}` })
      const profileResponse = await fetch(`${supabaseUrl}/rest/v1/profiles?${profileQuery}`, {
        headers: { apikey: anonKey, Authorization: `Bearer ${staleAccessToken}` },
      })
      assert.ok(profileResponse.ok || profileResponse.status === 401, 'Unexpected stale-token profile read status.')
      if (profileResponse.ok) assert.deepEqual(await profileResponse.json(), [], 'Stale JWT read the deleted profile.')

      const staleInsert = await fetch(`${supabaseUrl}/rest/v1/farms`, {
        method: 'POST',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${staleAccessToken}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          user_id: userA.id,
          name: 'Stale token farm',
          farmer_name: 'Deleted user',
          state: 'West Bengal',
          district: 'Nadia',
        }),
      })
      assert.ok(!staleInsert.ok, 'A stale JWT inserted a farm after account deletion.')

      const staleStorageWrite = await userA.client.storage.from(bucketName)
        .upload(`${userA.id}/after-account-deletion.txt`, Buffer.from('must be denied'))
      assert.ok(staleStorageWrite.error, 'A deleted account wrote a file using its stale access token.')

      const reauthentication = await createAnonClient().auth.signInWithPassword({
        email: userA.email,
        password: userA.password,
      })
      assert.ok(reauthentication.error, 'The deleted account can still sign in.')

      const otherUser = await userB.client.auth.getUser()
      assert.ifError(otherUser.error)
      assert.equal(otherUser.data.user.id, userB.id, 'Deleting User A affected User B authentication.')
    })
  } finally {
    const cleanupErrors = []
    for (const user of users.reverse()) {
      if (user === userA && userADeleted) continue
      try {
        await invokeAccountDeletion(user)
      } catch (cause) {
        cleanupErrors.push(new Error(`Could not clean up temporary staging user ${user.id}.`, { cause }))
      }
    }
    if (cleanupErrors.length) {
      throw new AggregateError(cleanupErrors, 'Some temporary staging users require manual cleanup before rerunning.')
    }
  }
})
