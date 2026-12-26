import type { DeleteResponse } from '~/types/places'

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id', { decode: true }) || ''
  if (!/^[\w-]+$/.test(id)) {
    throw createError({ statusCode: 400, message: 'Invalid place id' })
  }
  return placesApi<DeleteResponse>(event, `/places/${id}`, { method: 'DELETE' })
})
