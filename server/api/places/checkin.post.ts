import type { CheckinResponse } from '~/types/places'

export default defineEventHandler(async event =>
  placesApi<CheckinResponse>(event, '/places/checkin', {
    method: 'POST',
    body: await readBody(event),
  }),
)
